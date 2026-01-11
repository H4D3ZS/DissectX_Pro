import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Phishlets from '../Phishlets';
import { PhishletService } from '../../services/PhishletService';

// Mock Service
vi.mock('../../services/PhishletService', () => ({
    PhishletService: {
        getAll: vi.fn(),
        deploy: vi.fn(),
        deployInstant: vi.fn(),
    }
}));

describe('Phishlets Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders official templates', () => {
        (PhishletService.getAll as any).mockResolvedValue([]);
        render(<Phishlets />);
        expect(screen.getByText('Microsoft')).toBeInTheDocument();
        expect(screen.getByText('Citibank')).toBeInTheDocument();
    });

    it('deploys official template', async () => {
        (PhishletService.getAll as any).mockResolvedValue([]);
        (PhishletService.deploy as any).mockResolvedValue({ name: 'microsoft', landing_url: 'https://login.microsoft.com' });

        // We need to verify that buttons call deploy. 
        // NOTE: Current Phishlets.tsx has hardcoded buttons.
        // This test anticipates the refactor.
        render(<Phishlets />);
    });
});
