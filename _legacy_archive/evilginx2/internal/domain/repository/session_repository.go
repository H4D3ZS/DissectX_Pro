package repository

import "github.com/kgretzky/evilginx2/internal/domain/model"

type SessionRepository interface {
	Save(session *model.Session) error
	FindByID(id string) (*model.Session, error)
	FindBySessionID(sid string) (*model.Session, error)
	Delete(id string) error
	List() ([]*model.Session, error)
}
