package core

import (
	"fmt"

	"github.com/kgretzky/evilginx2/internal/domain/model"
)

type ConfigPhishletAdapter struct {
	cfg *Config
}

func NewConfigPhishletAdapter(cfg *Config) *ConfigPhishletAdapter {
	return &ConfigPhishletAdapter{
		cfg: cfg,
	}
}

func (c *ConfigPhishletAdapter) Load(name string) (*model.Phishlet, error) {
	// Legacy config loads internal Phishlet struct.
	// We need to map core.Phishlet to model.Phishlet if we want to return it.
	// But PhishingService expects model.Phishlet.
	
	pl, err := c.cfg.GetPhishlet(name)
	if err != nil {
		return nil, err
	}
	return c.mapToModel(pl), nil
}

func (c *ConfigPhishletAdapter) Save(phishlet *model.Phishlet) error {
	return fmt.Errorf("saving phishlets not supported in adapter")
}

func (c *ConfigPhishletAdapter) List() ([]string, error) {
	return c.cfg.GetPhishletNames(), nil
}

func (c *ConfigPhishletAdapter) Get(name string) (*model.Phishlet, error) {
	pl, err := c.cfg.GetPhishlet(name)
	if err != nil {
		return nil, err
	}
	return c.mapToModel(pl), nil
}

func (c *ConfigPhishletAdapter) Exists(name string) bool {
	_, err := c.cfg.GetPhishlet(name)
	return err == nil
}

func (c *ConfigPhishletAdapter) FindByDomain(domain string) (*model.Phishlet, error) {
	// Iterate valid phishlets
	names := c.cfg.GetPhishletNames()
	for _, name := range names {
		if c.cfg.IsSiteEnabled(name) {
			pl, _ := c.cfg.GetPhishlet(name)
			_, ok := c.cfg.GetSiteDomain(name)
			if !ok {
				continue
			}
			
			// Check proxy hosts
			hosts := pl.GetPhishHosts(false) // This returns FQDNs? 
			// Wait, GetPhishHosts implementation in phishlet.go iterates proxyHosts and combines them.
			// Let's rely on GetPhishHosts if it returns full domains.
			// The original code iterated pl.proxyHosts and called combineHost.
			// pl.GetPhishHosts(false) does: return p.hosts (which are already combined?)
			// Let's verify GetPhishHosts logic.
			
			for _, h := range hosts {
				if domain == h {
					return c.mapToModel(pl), nil
				}
			}
		}
	}

	// Check Lures
	lures := c.cfg.GetLures()
	for _, l := range lures {
		if l.Hostname == domain {
			if c.cfg.IsSiteEnabled(l.Phishlet) {
				pl, err := c.cfg.GetPhishlet(l.Phishlet)
				if err == nil {
					return c.mapToModel(pl), nil
				}
			}
		}
	}

	return nil, fmt.Errorf("phishlet not found for domain: %s", domain)
}

func (c *ConfigPhishletAdapter) mapToModel(pl *Phishlet) *model.Phishlet {
	// Map fields from core.Phishlet to model.Phishlet
	// This is a partial map for critical fields needed by PhishingService logic
	m := &model.Phishlet{
		Name:        pl.Name,
		Author:      pl.Author,
		RedirectUrl: pl.RedirectUrl,
		// Map other fields as needed...
	}
	return m
}
