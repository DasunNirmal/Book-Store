import { Dispatch, SetStateAction, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation } from "react-router";
import {
    ArrowLeftStartOnRectangleIcon,
    BookmarkIcon,
    HomeIcon,
    ShoppingCartIcon,
    UserIcon
} from "@heroicons/react/24/outline";
import { CompassIcon } from "@sidekickicons/react/24/outline";
import { useAuth } from "../context/AuthContext.tsx";
import { useCart } from "./providers/CartProvider.tsx";
import { useWindowWidth } from "../utils/useMediaQuery.ts";

const CIRCLE = 58; // same size as the desktop sidebar's selected circle

// The panel opens as a circle that grows from the centre of the menu button
const CIRCLE_ORIGIN = "calc(100% - 40px) -32px";
const circleClosed = `circle(0px at ${CIRCLE_ORIGIN})`;

const links = [
    { to: '/home', label: 'Home', icon: HomeIcon, page: ['', 'home'] },
    { to: '/discover', label: 'Discover', icon: CompassIcon, page: ['discover'] },
    { to: '/bookmark', label: 'Bookmark', icon: BookmarkIcon, page: ['bookmark'] },
    { to: '/cart', label: 'Cart', icon: ShoppingCartIcon, page: ['cart'] },
    { to: '/user', label: 'User', icon: UserIcon, page: ['user'] },
];
const LOGIN_INDEX = links.length;

interface MobileNavProps {
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
}

export const MobileNav = ({ open, setOpen }: MobileNavProps) => {
    const { pathname } = useLocation();
    const subpage = pathname.split("/")?.[1] ?? '';
    const { currentUser, logout, openAuthModal } = useAuth();
    const { cartItems } = useCart();
    const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const width = useWindowWidth();

    const cellRefs = useRef<(HTMLLIElement | null)[]>([]);
    const [centers, setCenters] = useState<({ x: number; y: number } | null)[]>([]);
    // The item being pressed (the circle follows your finger) and whether the finger is still down
    const [pressed, setPressed] = useState<number | null>(null);
    const [isDown, setIsDown] = useState(false);
    const releaseTimer = useRef<number | undefined>(undefined);

    const activeIndex = links.findIndex(link => link.page.includes(subpage));
    const cursorIndex = pressed ?? (activeIndex >= 0 ? activeIndex : null);

    // The circle has to cover the panel from its top-right origin to the far corner on any screen width
    const radius = Math.ceil(Math.hypot(width, 400)) + 24;
    const circleOpen = `circle(${radius}px at ${CIRCLE_ORIGIN})`;

    // Measure where each item sits so the selected circle can slide to it
    useLayoutEffect(() => {
        if (!open) {
            setCenters([]);
            return;
        }
        setCenters(cellRefs.current.map(cell =>
            cell ? { x: cell.offsetLeft + cell.offsetWidth / 2, y: cell.offsetTop + CIRCLE / 2 } : null
        ));
    }, [open, width]);

    // Once the page has changed, the circle simply rests on the active page
    useEffect(() => {
        setPressed(null);
        setIsDown(false);
    }, [pathname]);

    useEffect(() => () => window.clearTimeout(releaseTimer.current), []);

    const press = (index: number) => {
        window.clearTimeout(releaseTimer.current);
        setPressed(index);
        setIsDown(true);
    };
    const release = () => {
        setIsDown(false);
        // Keep the circle on the item until the new page is shown, so it doesn't jump back first
        window.clearTimeout(releaseTimer.current);
        releaseTimer.current = window.setTimeout(() => setPressed(null), 450);
    };
    const cancel = () => {
        window.clearTimeout(releaseTimer.current);
        setIsDown(false);
        setPressed(null);
    };

    const pointerHandlers = (index: number) => ({
        onPointerDown: () => press(index),
        onPointerUp: release,
        onPointerCancel: cancel,
    });

    const cursor = cursorIndex !== null ? centers[cursorIndex] : null;

    // Icon sits above the circle; the blend turns it dark on the light panel and cream on the dark circle
    const iconClass = "relative z-10 flex items-center justify-center text-white mix-blend-difference";

    return (
        <>
            {/* Top bar */}
            <header className="fixed top-0 inset-x-0 h-16 z-60 flex items-center justify-between px-4 bg-stone-50 border-b border-slate-700/20">
                <Link to="/home" className="text-xl font-bold text-rose-500">Book Haven</Link>

                {/* Menu button (same three-line icon as the desktop menu) */}
                <motion.button
                    onClick={() => setOpen(!open)}
                    whileTap={{ scale: 0.9, backgroundColor: '#e2e8f0' }}
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    className='relative rounded-full border-2 border-slate-700 w-[48px] h-[48px] cursor-pointer'>
                    <div className='absolute w-fit h-fit m-auto top-1 left-0 bottom-0 right-0'>
                        <div className='relative w-[18px] h-[18px]'>
                            <motion.span
                                animate={{rotate: open ? -45 : 0, y: open ? 1.5 : 0, width: open ? "58%" : "13px"}}
                                transition={{type: "spring", stiffness: 100}}
                                className='block relative w-[13px] h-[2px] bg-slate-700 mb-1 rounded-lg'/>
                            <motion.span
                                animate={{width: open ? "140%" : "18px"}}
                                transition={{type: "spring", stiffness: 100}}
                                className='block relative w-[18px] h-[2px] bg-slate-700 mb-1 rounded-lg'/>
                            <motion.span
                                animate={{ rotate: open ? 45 : 0, y: open ? -1.5 : 0, width: open ? "58%" : "13px"}}
                                transition={{type: "spring", stiffness: 100}}
                                className='block relative w-[13px] h-[2px] bg-slate-700 mb-1 rounded-lg'/>
                        </div>
                    </div>
                </motion.button>
            </header>

            {/* The menu. It stays open while pages change underneath it. */}
            <AnimatePresence>
                {open && (
                    <motion.nav
                        key="mobile-menu"
                        initial={{ clipPath: circleClosed, y: -16 }}
                        animate={{ clipPath: circleOpen, y: 0 }}
                        exit={{
                            clipPath: circleClosed,
                            y: -16,
                            transition: { type: "spring", stiffness: 200, damping: 40 }
                        }}
                        transition={{ type: "spring", stiffness: 110, damping: 14 }}
                        // Listening to updates makes Framer run this on the main thread. The browser-driven
                        // version flashed back to the closed circle for one frame when it finished.
                        onUpdate={() => {}}
                        className="fixed top-16 inset-x-0 z-40 bg-stone-50 rounded-b-3xl shadow-xl border-b border-slate-700/20 px-6 pt-6 pb-8"
                    >
                        <ul className="relative grid grid-cols-3 gap-y-6 justify-items-center max-w-lg mx-auto">

                            {/* The selected circle: slides between items with a spring, like the desktop sidebar */}
                            {cursor && (
                                <motion.div
                                    initial={false}
                                    animate={{
                                        x: cursor.x - CIRCLE / 2,
                                        y: cursor.y - CIRCLE / 2,
                                        scale: isDown ? 0.88 : 1,
                                        backgroundColor: isDown ? '#1e293b' : '#334155'
                                    }}
                                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                                    style={{ width: CIRCLE, height: CIRCLE }}
                                    className="absolute top-0 left-0 rounded-full pointer-events-none"
                                />
                            )}

                            {links.map((link, index) => (
                                <li key={link.to} ref={el => { cellRefs.current[index] = el; }}>
                                    {/* Items drop in one after another with a spring (position only, so the blend keeps working) */}
                                    <motion.div
                                        initial={{ top: -24 }}
                                        animate={{ top: 0 }}
                                        transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.08 + index * 0.05 }}
                                        className="relative"
                                    >
                                        <Link
                                            to={link.to}
                                            {...pointerHandlers(index)}
                                            className="flex flex-col items-center gap-2 select-none"
                                        >
                                            <span className="relative">
                                                <span className={iconClass} style={{ width: CIRCLE, height: CIRCLE }}>
                                                    <link.icon className="h-8 w-8" />
                                                </span>
                                                {link.to === '/cart' && cartCount > 0 && (
                                                    <motion.span
                                                        key={cartCount}
                                                        initial={{ scale: 0.4 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ type: "spring", stiffness: 400, damping: 12 }}
                                                        className="absolute top-1 right-1 z-20 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-xs flex items-center justify-center">
                                                        {cartCount}
                                                    </motion.span>
                                                )}
                                            </span>
                                            <span className="text-sm text-slate-700">{link.label}</span>
                                        </Link>
                                    </motion.div>
                                </li>
                            ))}

                            {/* Login / Logout */}
                            <li ref={el => { cellRefs.current[LOGIN_INDEX] = el; }}>
                                <motion.div
                                    initial={{ top: -24 }}
                                    animate={{ top: 0 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.08 + LOGIN_INDEX * 0.05 }}
                                    className="relative"
                                >
                                    <button
                                        {...pointerHandlers(LOGIN_INDEX)}
                                        onClick={() => {
                                            if (currentUser) logout(); else openAuthModal();
                                            cancel();
                                        }}
                                        className="flex flex-col items-center gap-2 cursor-pointer select-none"
                                    >
                                        <span className={iconClass} style={{ width: CIRCLE, height: CIRCLE }}>
                                            <ArrowLeftStartOnRectangleIcon className="h-8 w-8" />
                                        </span>
                                        <span className="text-sm text-slate-700">{currentUser ? 'Logout' : 'Login'}</span>
                                    </button>
                                </motion.div>
                            </li>
                        </ul>
                    </motion.nav>
                )}
            </AnimatePresence>
        </>
    );
};
