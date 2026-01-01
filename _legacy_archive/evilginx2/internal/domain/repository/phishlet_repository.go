package repository

import "github.com/kgretzky/evilginx2/internal/domain/model"

type PhishletRepository interface {
	Load(name string) (*model.Phishlet, error)
	Save(phishlet *model.Phishlet) error
	List() ([]string, error)
	Get(name string) (*model.Phishlet, error)
	FindByDomain(domain string) (*model.Phishlet, error)
	Exists(name string) bool
}
