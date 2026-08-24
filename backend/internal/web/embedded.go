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

func (h *SPAHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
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
