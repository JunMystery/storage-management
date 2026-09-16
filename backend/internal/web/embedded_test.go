package web

import (
	"net/http/httptest"
	"strings"
	"testing"
)

func TestSPAHandler_SecurityHeaders(t *testing.T) {
	handler := NewSPAHandler()

	req := httptest.NewRequest("GET", "/", nil)
	rr := httptest.NewRecorder()

	handler.ServeHTTP(rr, req)

	expectedHeaders := map[string]string{
		"X-Frame-Options":        "DENY",
		"X-Content-Type-Options": "nosniff",
		"Referrer-Policy":        "strict-origin-when-cross-origin",
		"Permissions-Policy":    "camera=(), microphone=(), geolocation=()",
	}

	for header, expectedVal := range expectedHeaders {
		val := rr.Header().Get(header)
		if val != expectedVal {
			t.Errorf("expected header %s to be %q, got %q", header, expectedVal, val)
		}
	}

	csp := rr.Header().Get("Content-Security-Policy")
	if csp == "" {
		t.Error("expected Content-Security-Policy header to be present, got empty")
	}
	if !strings.Contains(csp, "frame-ancestors 'none'") {
		t.Errorf("expected CSP to contain frame-ancestors 'none', got %q", csp)
	}
}
