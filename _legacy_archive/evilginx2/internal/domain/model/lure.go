package model

type Lure struct {
	Id              string `json:"id"`
	Hostname        string `json:"hostname"`
	Path            string `json:"path"`
	RedirectUrl     string `json:"redirect_url"`
	Phishlet        string `json:"phishlet"`
	Redirector      string `json:"redirector"`
	UserAgentFilter string `json:"ua_filter"`
	Info            string `json:"info"`
	OgTitle         string `json:"og_title"`
	OgDescription   string `json:"og_desc"`
	OgImageUrl      string `json:"og_image"`
	OgUrl           string `json:"og_url"`
	PausedUntil     int64  `json:"paused"`
}
