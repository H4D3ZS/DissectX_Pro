package model

import "regexp"

type ProxyHost struct {
	PhishSubdomain string
	OrigSubdomain  string
	Domain         string
	HandleSession  bool
	IsLanding      bool
	AutoFilter     bool
}

type SubFilter struct {
	Subdomain    string
	Domain       string
	Mime         []string
	Regexp       string
	Replace      string
	RedirectOnly bool
	WithParams   []string
}

type CookieAuthToken struct {
	Domain   string
	Name     string
	Re       *regexp.Regexp
	HttpOnly bool
	Optional bool
	Always   bool
}

type BodyAuthToken struct {
	Domain string
	Path   *regexp.Regexp
	Name   string
	Search *regexp.Regexp
}

type HttpAuthToken struct {
	Domain string
	Path   *regexp.Regexp
	Name   string
	Header string
}

type PhishletVersion struct {
	Major int
	Minor int
	Build int
}

type PostField struct {
	Tp     string
	KeyS   string
	Key    *regexp.Regexp
	Search *regexp.Regexp
}

type ForcePostSearch struct {
	Key    *regexp.Regexp
	Search *regexp.Regexp
}

type ForcePostForce struct {
	Key   string
	Value string
}

type ForcePost struct {
	Path   *regexp.Regexp
	Search []ForcePostSearch
	Force  []ForcePostForce
	Tp     string
}

type LoginUrl struct {
	Domain string
	Path   string
}

type JsInject struct {
	Id             string
	TriggerDomains []string
	TriggerPaths   []*regexp.Regexp
	TriggerParams  []string
	Script         string
}

type Intercept struct {
	Domain     string
	Path       *regexp.Regexp
	HttpStatus int
	Body       string
	Mime       string
}

type Phishlet struct {
	Name             string
	ParentName       string
	Path             string
	Author           string
	Version          PhishletVersion
	RedirectUrl      string
	ProxyHosts       []ProxyHost
	Domains          []string
	Subfilters       map[string][]SubFilter
	CookieAuthTokens map[string][]*CookieAuthToken
	BodyAuthTokens   map[string]*BodyAuthToken
	HttpAuthTokens   map[string]*HttpAuthToken
	AuthUrls         []*regexp.Regexp
	Username         PostField
	Password         PostField
	LandingPath      []string
	Custom           []PostField
	ForcePost        []ForcePost
	Login            LoginUrl
	JsInject         []JsInject
	Intercept        []Intercept
	CustomParams     map[string]string
	IsTemplate       bool
}

func NewPhishlet(name string) *Phishlet {
	return &Phishlet{
		Name:             name,
		Subfilters:       make(map[string][]SubFilter),
		CookieAuthTokens: make(map[string][]*CookieAuthToken),
		BodyAuthTokens:   make(map[string]*BodyAuthToken),
		HttpAuthTokens:   make(map[string]*HttpAuthToken),
		CustomParams:     make(map[string]string),
	}
}
