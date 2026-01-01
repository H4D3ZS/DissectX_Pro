package buntdb

import (
	"encoding/json"
	"fmt"
	"strconv"
	"time"

	"github.com/kgretzky/evilginx2/database"
	"github.com/kgretzky/evilginx2/internal/domain/model"
	"github.com/kgretzky/evilginx2/internal/domain/repository"
	"github.com/tidwall/buntdb"
)

const SessionTable = "sessions"

// Verify interface compliance
var _ repository.SessionRepository = (*BuntdbSessionRepository)(nil)

type BuntdbSessionRepository struct {
	db   *buntdb.DB
}

func NewBuntdbSessionRepository(db *buntdb.DB) (*BuntdbSessionRepository, error) {
	repo := &BuntdbSessionRepository{
		db:   db,
	}
	repo.initIndices()
	return repo, nil
}

func (r *BuntdbSessionRepository) initIndices() {
	// Indices are managed by database.go legacy code usually, but we ensure they exist
	r.db.CreateIndex("sessions_id", SessionTable+":*", buntdb.IndexJSON("id"))
	r.db.CreateIndex("sessions_sid", SessionTable+":*", buntdb.IndexJSON("session_id"))
}

func (r *BuntdbSessionRepository) Save(s *model.Session) error {
	// 1. Check if session exists (by UUID/SessionId) to get Legacy ID
	var legacyID int
	var existing *database.Session
	
	err := r.db.View(func(tx *buntdb.Tx) error {
		// Legacy uses FindBySid which uses Index "sessions_sid".
		pivot := fmt.Sprintf(`{"session_id":"%s"}`, s.Id)
		tx.AscendEqual("sessions_sid", pivot, func(key, value string) bool {
			existing = &database.Session{}
			json.Unmarshal([]byte(value), existing)
			legacyID = existing.Id
			return false
		})
		return nil
	})

	if existing == nil {
		legacyID, err = r.getNextId(SessionTable)
		if err != nil {
			return err
		}
	}

	// Map CookieTokens
	dbTokens := make(map[string]map[string]*database.CookieToken)
	for domain, tokenMap := range s.CookieTokens {
		dbTokens[domain] = make(map[string]*database.CookieToken)
		for name, t := range tokenMap {
			dbTokens[domain][name] = &database.CookieToken{
				Name:     t.Name,
				Value:    t.Value,
				Path:     t.Path,
				HttpOnly: t.HttpOnly,
			}
		}
	}

	// 2. Map model to legacy
	ls := &database.Session{
		Id:           legacyID,
		SessionId:    s.Id,
		Phishlet:     s.PhishletName,
		LandingURL:   s.RedirectURL,
		Username:     s.Username,
		Password:     s.Password,
		Custom:       s.Custom,
		BodyTokens:   s.BodyTokens,
		HttpTokens:   s.HttpTokens,
		CookieTokens: dbTokens,
		UserAgent:    s.UserAgent,
		RemoteAddr:   s.RemoteAddr,
		CreateTime:   time.Now().Unix(),
		UpdateTime:   time.Now().Unix(),
	}
	
	if existing != nil {
		ls.CreateTime = existing.CreateTime
	}

	// 3. Save
	jf, _ := json.Marshal(ls)
	return r.db.Update(func(tx *buntdb.Tx) error {
		key := fmt.Sprintf("%s:%d", SessionTable, legacyID)
		tx.Set(key, string(jf), nil)
		return nil
	})
}

func (r *BuntdbSessionRepository) getNextId(table_name string) (int, error) {
	var id int = 1
	var err error
	err = r.db.Update(func(tx *buntdb.Tx) error {
		var s_id string
		if s_id, err = tx.Get(table_name + ":0:id"); err == nil {
			if id, err = strconv.Atoi(s_id); err != nil {
				return err
			}
		}
		tx.Set(table_name+":0:id", strconv.Itoa(id+1), nil)
		return nil
	})
	return id, err
}

func (r *BuntdbSessionRepository) FindByID(id string) (*model.Session, error) {
	var s model.Session
	err := r.db.View(func(tx *buntdb.Tx) error {
		key := SessionTable + ":" + id
		val, err := tx.Get(key)
		if err != nil {
			return err
		}
		return json.Unmarshal([]byte(val), &s)
	})
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (r *BuntdbSessionRepository) FindBySessionID(sid string) (*model.Session, error) {
	// In our model ID is the SessionID
	return r.FindByID(sid)
}

func (r *BuntdbSessionRepository) Delete(id string) error {
	return r.db.Update(func(tx *buntdb.Tx) error {
		key := SessionTable + ":" + id
		_, err := tx.Delete(key)
		return err
	})
}

func (r *BuntdbSessionRepository) List() ([]*model.Session, error) {
	var sessions []*model.Session
	err := r.db.View(func(tx *buntdb.Tx) error {
		err := tx.Ascend("sessions_id", func(key, val string) bool {
			var s model.Session
			if err := json.Unmarshal([]byte(val), &s); err == nil {
				sessions = append(sessions, &s)
			}
			return true
		})
		return err
	})
	return sessions, err
}
