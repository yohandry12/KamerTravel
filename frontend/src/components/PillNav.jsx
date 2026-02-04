import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';

const PillNav = ({
    logo,
    logoAlt = "Logo",
    items = [],
    activeHref,
    className = "",
    ease = "power2.easeOut",
    baseColor = "#000000",
    pillColor = "#ffffff",
    hoveredPillTextColor = "#ffffff",
    pillTextColor = "#000000",
    children
}) => {
    const navRef = useRef(null);
    const pillRef = useRef(null);
    const linksRef = useRef([]);
    const location = useLocation();
    const [isHovering, setIsHovering] = useState(false);

    // Sync active link with location if not explicitly provided
    const currentHref = activeHref || location.pathname;

    const movePill = (target) => {
        if (!target || !pillRef.current) return;

        const { offsetLeft, offsetWidth } = target;

        gsap.to(pillRef.current, {
            x: offsetLeft,
            width: offsetWidth,
            duration: 0.4,
            ease: ease,
            opacity: 1
        });
    };

    const handleMouseEnter = (e) => {
        setIsHovering(true);
        movePill(e.currentTarget);
    };

    const handleMouseLeave = () => {
        setIsHovering(false);
        // Return to active item
        const activeItem = linksRef.current.find(link => {
            const href = link?.getAttribute('href');
            return href === '/' ? currentHref === '/' : currentHref.startsWith(href);
        });
        if (activeItem) {
            movePill(activeItem);
        } else {
            gsap.to(pillRef.current, { opacity: 0, duration: 0.3 });
        }
    };

    useEffect(() => {
        // Initial position
        const activeItem = linksRef.current.find(link => {
            const href = link?.getAttribute('href');
            return href === '/' ? currentHref === '/' : currentHref.startsWith(href);
        });
        if (activeItem) {
            movePill(activeItem);
        } else {
            gsap.set(pillRef.current, { opacity: 0 });
        }
    }, [currentHref]);

    return (
        <nav
            ref={navRef}
            className={`flex items-center justify-between px-6 py-3 rounded-full shadow-lg ${className}`}
            style={{ backgroundColor: baseColor }}
        >
            {/* Logo Section */}
            <div className="flex items-center gap-3 mr-8">
                {typeof logo === 'string' ? (
                    <img src={logo} alt={logoAlt} className="h-8 w-auto" />
                ) : (
                    logo // Component
                )}
            </div>

            {/* Links Container */}
            <div className="relative flex items-center gap-1">
                {/* Animated Pill */}
                <div
                    ref={pillRef}
                    className="absolute h-full rounded-full z-0 top-0 left-0 pointer-events-none"
                    style={{ backgroundColor: pillColor }}
                />

                {/* Items */}
                {items.map((item, index) => {
                    const isActive = item.href === '/' ? currentHref === '/' : currentHref.startsWith(item.href);
                    return (
                        <Link
                            key={index}
                            to={item.href}
                            ref={el => linksRef.current[index] = el}
                            className="relative z-10 px-5 py-2 text-sm font-bold transition-colors duration-300 no-underline whitespace-nowrap"
                            style={{
                                color: isActive || isHovering ? hoveredPillTextColor : '#94a3b8' // Slate-400 fallback
                            }}
                            onMouseEnter={handleMouseEnter}
                            onMouseLeave={handleMouseLeave}
                        >
                            <span style={{
                                color: (isActive && !isHovering) ? pillTextColor :
                                    (isHovering && pillRef.current?.bg === pillColor) ? pillTextColor : 'inherit'
                            }}>
                                {item.label}
                            </span>
                        </Link>
                    )
                })}
            </div>

            {/* Extra Content (Profile, etc.) */}
            {children && (
                <div className="flex items-center gap-4 ml-8">
                    {children}
                </div>
            )}
        </nav>
    );
};

export default PillNav;
