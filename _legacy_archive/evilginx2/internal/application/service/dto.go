package service

type RequestInfo struct {
	RemoteAddr string
	UserAgent  string
	Host       string
	Path       string
	Query      map[string][]string
}

type SessionDTO struct {
	ID           string `json:"id"`
	PhishletName string `json:"phishlet"`
	LandingURL   string `json:"landing_url"`
	RemoteAddr   string `json:"remote_addr"`
	UserAgent    string `json:"user_agent"`
}

type ProxyActionType int

const (
	ActionAllow ProxyActionType = iota
	ActionBlock
	ActionRedirect
	ActionResponse
)

type ProxyInstruction struct {
	Type        ProxyActionType
	RedirectURL string
	Body        string
	ContentType string
	StatusCode  int
	Headers     map[string]string
}
