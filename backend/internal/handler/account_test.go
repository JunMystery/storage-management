package handler

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestHTTP_AccountEndpoints(t *testing.T) {
	server := setupTestServer(t)

	// 1. Setup Master Admin
	setupBody := []byte(`{"username":"admin","email":"admin@test.local","password":"InitialMasterPass123!","full_name":"Master Admin"}`)
	req := httptest.NewRequest("POST", "/api/v1/auth/setup", bytes.NewReader(setupBody))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("setup failed: %d (%s)", rec.Code, rec.Body.String())
	}

	var setupRes struct {
		Data struct {
			AccessToken string `json:"access_token"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &setupRes); err != nil {
		t.Fatalf("failed to decode setup res: %v", err)
	}
	token := setupRes.Data.AccessToken

	// 2. Get Profile
	req = httptest.NewRequest("GET", "/api/v1/account/profile", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected profile 200, got %d (%s)", rec.Code, rec.Body.String())
	}

	// 3. Update Profile
	updateBody := []byte(`{"full_name":"Super Administrator","email":"updated_admin@test.local"}`)
	req = httptest.NewRequest("PUT", "/api/v1/account/profile", bytes.NewReader(updateBody))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected update profile 200, got %d (%s)", rec.Code, rec.Body.String())
	}

	// 4. List Sessions
	req = httptest.NewRequest("GET", "/api/v1/account/sessions", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected list sessions 200, got %d (%s)", rec.Code, rec.Body.String())
	}

	// 5. Change Password - Negative Test (wrong current password)
	wrongPwdBody := []byte(`{"current_password":"WrongPassword123!","new_password":"BrandNewPassword123!","revoke_other_sessions":true}`)
	req = httptest.NewRequest("POST", "/api/v1/account/change-password", bytes.NewReader(wrongPwdBody))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code == http.StatusOK {
		t.Fatalf("expected error on wrong current password, got 200")
	}

	// 6. Change Password - Positive Test
	correctPwdBody := []byte(`{"current_password":"InitialMasterPass123!","new_password":"BrandNewPassword123!","revoke_other_sessions":true}`)
	req = httptest.NewRequest("POST", "/api/v1/account/change-password", bytes.NewReader(correctPwdBody))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected change password 200, got %d (%s)", rec.Code, rec.Body.String())
	}

	// 7. Revoke Other Sessions
	req = httptest.NewRequest("DELETE", "/api/v1/account/sessions/other", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec = httptest.NewRecorder()
	server.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected revoke other sessions 200, got %d (%s)", rec.Code, rec.Body.String())
	}
}
