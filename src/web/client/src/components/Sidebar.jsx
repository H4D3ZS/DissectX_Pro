import React from 'react';
import { Link, useRoute } from 'wouter';

const ActiveLink = (props) => {
    const [isActive] = useRoute(props.to);
    return (
        <Link {...props} className={isActive ? "nav-item active" : "nav-item"}>
            {props.children}
        </Link>
    );
};

function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="brand">
                <h1><i className="fas fa-microchip"></i> DissectX</h1>
            </div>
            <nav className="nav-menu">
                <ActiveLink to="/">
                    <i className="fas fa-tachometer-alt"></i> Dashboard
                </ActiveLink>
                <ActiveLink to="/pentest">
                    <i className="fas fa-shield-alt"></i> Vulnerability Assessment
                </ActiveLink>
                <ActiveLink to="/phisher">
                    <i className="fas fa-fish"></i> Phisher
                </ActiveLink>
                <ActiveLink to="/network">
                    <i className="fas fa-network-wired"></i> Infrastructure Graph
                </ActiveLink>
                <ActiveLink to="/decompiler">
                    <i className="fas fa-code"></i> Reverse Engineering
                </ActiveLink>
                <ActiveLink to="/debugger">
                    <i className="fas fa-bug"></i> Dynamic Analysis
                </ActiveLink>
                <ActiveLink to="/reports">
                    <i className="fas fa-file-contract"></i> Security Audit Reports
                </ActiveLink>
                <div className="nav-divider"></div>
                <ActiveLink to="/mobile-rev">
                    <i className="fas fa-mobile-alt"></i> Mobile Security Research
                </ActiveLink>
                <ActiveLink to="/settings">
                    <i className="fas fa-cog"></i> Configuration
                </ActiveLink>
            </nav>
            <div className="sidebar-footer">
                <div className="status-indicator online">
                    <span className="dot"></span> System Online
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
