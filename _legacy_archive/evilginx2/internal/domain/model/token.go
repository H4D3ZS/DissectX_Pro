package model

// Authentication Token Types
const (
	TokenTypeCookie = "cookie"
	TokenTypeBody   = "body"
	TokenTypeHttp   = "http"
)

type CookieToken struct {
	Name     string
	Value    string
	Path     string
	HttpOnly bool
}
