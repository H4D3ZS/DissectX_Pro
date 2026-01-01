package service

import (
	"fmt"
	"net/http"
	"regexp"
	"time"

	"github.com/kgretzky/evilginx2/internal/domain/model"
	"github.com/kgretzky/evilginx2/internal/domain/repository"
)

type PhishingService struct {
	sessionRepo    repository.SessionRepository
	phishletRepo   repository.PhishletRepository
	lureRepo       repository.LureRepository
	baseCookieName string
}

func NewPhishingService(sRepo repository.SessionRepository, pRepo repository.PhishletRepository, lRepo repository.LureRepository, cookieName string) *PhishingService {
	return &PhishingService{
		sessionRepo:    sRepo,
		phishletRepo:   pRepo,
		lureRepo:       lRepo,
		baseCookieName: cookieName,
	}
}

// HandleRequest is the main entry point for the Application Layer
func (s *PhishingService) HandleRequest(req *http.Request) (*ProxyInstruction, error) {
	// 1. Identify Phishlet from Hostname
	phishlet, err := s.phishletRepo.FindByDomain(req.Host)
	if err != nil {
		return nil, fmt.Errorf("unknown host: %s", req.Host)
	}

	// 2. Resolve Lure (if any)
	lure, _ := s.lureRepo.GetByPath(phishlet.Name, req.Host, req.URL.Path)

	// Validate Lure Constraints
	if lure != nil {
		if lure.PausedUntil > 0 && time.Now().Unix() < lure.PausedUntil {
			return &ProxyInstruction{
				Type:       ActionBlock,
				StatusCode: 403,
				Body:       "Access Denied",
			}, nil
		}

		if lure.UserAgentFilter != "" {
			matched, _ := regexp.MatchString(lure.UserAgentFilter, req.UserAgent())
			if !matched {
				return &ProxyInstruction{
					Type:       ActionBlock,
					StatusCode: 404,
					Body:       "Not Found",
				}, nil
			}
		}
	}

	// 3. Manage Session
	var session *model.Session
	cookieName := fmt.Sprintf("%s_%s", phishlet.Name, s.baseCookieName)
	if cookie, err := req.Cookie(cookieName); err == nil {
		session, _ = s.sessionRepo.FindBySessionID(cookie.Value)
	}

	if session == nil {
		// No session found
		if lure != nil {
			// Triggered Lure -> Create Session
			reqInfo := RequestInfo{
				RemoteAddr: req.RemoteAddr,
				UserAgent:  req.UserAgent(),
				Host:       req.Host,
				Path:       req.URL.Path,
			}
			session, err = s.CreateSession(phishlet.Name, lure, reqInfo)
			if err != nil {
				return nil, err
			}
			
			// Redirect to target
			return &ProxyInstruction{
				Type:        ActionRedirect,
				RedirectURL: session.RedirectURL,
			}, nil
		}
		
		// No session and no lure -> Block or 404
		return &ProxyInstruction{
			Type:       ActionResponse,
			StatusCode: 404,
			Body:       "Not Found",
		}, nil
	}

	// 4. Session exists -> Allow Proxy
	return &ProxyInstruction{
		Type: ActionAllow,
	}, nil
}

func (s *PhishingService) CreateSession(phishletName string, lure *model.Lure, req RequestInfo) (*model.Session, error) {
	if !s.phishletRepo.Exists(phishletName) {
		return nil, fmt.Errorf("phishlet not found: %s", phishletName)
	}

	session := model.NewSession(phishletName)
	session.PhishletName = phishletName
	session.State = model.SessionStateNew
	session.RemoteAddr = req.RemoteAddr
	session.UserAgent = req.UserAgent
	session.PhishLure = lure

	// Set RedirectURL logic
	phishlet, _ := s.phishletRepo.Get(phishletName)
	session.RedirectURL = phishlet.RedirectUrl
	if lure != nil && lure.RedirectUrl != "" {
		session.RedirectURL = lure.RedirectUrl
	}

	// Persist
	err := s.sessionRepo.Save(session)
	if err != nil {
		return nil, err
	}

	return session, nil
}

func (s *PhishingService) TransitionState(sessionID string, newState string) error {
    session, err := s.sessionRepo.FindByID(sessionID)
    if err != nil {
        return err
    }
    
    session.State = newState
    // Trigger any domain events here?
    
    return s.sessionRepo.Save(session)
}
