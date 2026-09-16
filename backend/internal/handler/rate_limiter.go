package handler

import (
	"encoding/json"
	"net/http"
	"strings"
	"sync"
	"time"
)

type ipBucket struct {
	tokens     int
	lastRefill time.Time
}

type IPRateLimiter struct {
	mu          sync.Mutex
	buckets     map[string]*ipBucket
	maxTokens   int
	refillRate  time.Duration
	cleanTicker *time.Ticker
	done        chan struct{}
}

func NewIPRateLimiter(maxRequests int, window time.Duration) *IPRateLimiter {
	limiter := &IPRateLimiter{
		buckets:     make(map[string]*ipBucket),
		maxTokens:   maxRequests,
		refillRate:  window,
		cleanTicker: time.NewTicker(5 * time.Minute),
		done:        make(chan struct{}),
	}

	go func() {
		for {
			select {
			case <-limiter.done:
				return
			case <-limiter.cleanTicker.C:
				limiter.mu.Lock()
				cutoff := time.Now().Add(-10 * window)
				for ip, b := range limiter.buckets {
					if b.lastRefill.Before(cutoff) {
						delete(limiter.buckets, ip)
					}
				}
				limiter.mu.Unlock()
			}
		}
	}()

	return limiter
}

func (l *IPRateLimiter) Close() {
	l.cleanTicker.Stop()
	select {
	case <-l.done:
	default:
		close(l.done)
	}
}

func (l *IPRateLimiter) allow(ip string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	now := time.Now()
	b, exists := l.buckets[ip]
	if !exists {
		l.buckets[ip] = &ipBucket{
			tokens:     l.maxTokens - 1,
			lastRefill: now,
		}
		return true
	}

	elapsed := now.Sub(b.lastRefill)
	if elapsed >= l.refillRate {
		b.tokens = l.maxTokens
		b.lastRefill = now
	}

	if b.tokens > 0 {
		b.tokens--
		return true
	}

	return false
}

func (l *IPRateLimiter) Limit(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ip := r.RemoteAddr
		if colon := strings.LastIndex(ip, ":"); colon != -1 {
			ip = ip[:colon]
		}

		if !l.allow(ip) {
			w.Header().Set("Retry-After", "60")
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			w.WriteHeader(http.StatusTooManyRequests)
			_ = json.NewEncoder(w).Encode(Envelope{
				Success: false,
				Error: &ErrorBody{
					Code:    "RATE_LIMIT_EXCEEDED",
					Message: "Too many requests. Please try again later.",
				},
			})
			return
		}

		next.ServeHTTP(w, r)
	})
}
