package core

import (
	"fmt"

	"github.com/kgretzky/evilginx2/internal/domain/model"
)

// Ensure Config implements the interface (or we create a wrapper)
type ConfigLureAdapter struct {
	cfg *Config
}

func NewConfigLureAdapter(cfg *Config) *ConfigLureAdapter {
	return &ConfigLureAdapter{
		cfg: cfg,
	}
}

func (c *ConfigLureAdapter) GetByPath(phishletName string, domain string, path string) (*model.Lure, error) {
	legacyLure, err := c.cfg.GetLureByPath(phishletName, domain, path)
	if err != nil {
		return nil, err
	}

	// Map legacy Lure to Domain Lure
	return &model.Lure{
		Id:              legacyLure.Id,
		Hostname:        legacyLure.Hostname,
		Path:            legacyLure.Path,
		RedirectUrl:     legacyLure.RedirectUrl,
		Phishlet:        legacyLure.Phishlet,
		Redirector:      legacyLure.Redirector,
		UserAgentFilter: legacyLure.UserAgentFilter,
		Info:            legacyLure.Info,
		OgTitle:         legacyLure.OgTitle,
		OgDescription:   legacyLure.OgDescription,
		OgImageUrl:      legacyLure.OgImageUrl,
		OgUrl:           legacyLure.OgUrl,
		PausedUntil:     legacyLure.PausedUntil,
	}, nil
}

func (c *ConfigLureAdapter) List() ([]*model.Lure, error) {
	return nil, fmt.Errorf("not implemented")
}
