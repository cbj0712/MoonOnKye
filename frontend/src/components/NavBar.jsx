import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaCommentDots, FaKey } from 'react-icons/fa';
import styles from '../Chat.module.css';

function NavBar() {
    const location = useLocation();

    const navItems = [
        { to: "/", icon: FaHome, label: "홈" },
        { to: "/chat", icon: FaCommentDots, label: "채팅" },
        { to: "/settings", icon: FaKey, label: "API 관리" },
    ];

    return (
        <nav className={styles.navBar}>
            {navItems.map((item) => (
                <Link
                    key={item.to}
                    to={item.to}
                    className={`${styles.navItem} ${location.pathname === item.to ? styles.activeNavItem : ''}`}
                    >

                    <item.icon size={24} />
                    <span>{item.label}</span>
                </Link>
            ))}
        </nav>
    );
}

export default NavBar;