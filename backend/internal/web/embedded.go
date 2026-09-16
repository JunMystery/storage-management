package web

import (
	"embed"
	"io"
	"io/fs"
	"net/http"
	"strings"
)

// DistFS holds embedded frontend static assets if built with tag
//
//go:embed all:dist/*
var DistFS embed.FS

type SPAHandler struct {
	fileServer http.Handler
	fileSystem fs.FS
}

func NewSPAHandler() *SPAHandler {
	sub, err := fs.Sub(DistFS, "dist")
	if err != nil {
		return &SPAHandler{}
	}
	return &SPAHandler{
		fileServer: http.FileServer(http.FS(sub)),
		fileSystem: sub,
	}
}

func (h *SPAHandler) applySecurityHeaders(w http.ResponseWriter) {
	w.Header().Set("X-Frame-Options", "DENY")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
	w.Header().Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
	w.Header().Set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';")
}

func (h *SPAHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	h.applySecurityHeaders(w)

	if h.fileSystem == nil {
		http.NotFound(w, r)
		return
	}

	path := strings.TrimPrefix(r.URL.Path, "/")
	if path == "" {
		path = "index.html"
	}

	// Check if physical file exists in embedded assets
	file, err := h.fileSystem.Open(path)
	if err == nil {
		file.Close()
		h.fileServer.ServeHTTP(w, r)
		return
	}

	// Fallback to index.html for React SPA client-side routing
	indexFile, err := h.fileSystem.Open("index.html")
	if err != nil {
		http.NotFound(w, r)
		return
	}
	defer indexFile.Close()

	stat, _ := indexFile.Stat()
	http.ServeContent(w, r, "index.html", stat.ModTime(), indexFile.(io.ReadSeeker))
}
