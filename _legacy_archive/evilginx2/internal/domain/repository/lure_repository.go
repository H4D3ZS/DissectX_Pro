package repository

import "github.com/kgretzky/evilginx2/internal/domain/model"

type LureRepository interface {
	GetByPath(phishletName string, domain string, path string) (*model.Lure, error)
	List() ([]*model.Lure, error)
}
