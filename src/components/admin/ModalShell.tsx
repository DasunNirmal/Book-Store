import { motion } from "framer-motion";

interface ModalShellProps {
    onClose: () => void;
    maxWidth?: string;
    children: React.ReactNode;
}

// Backdrop + centred panel used by the admin windows.
// The panel only moves and fades (cheap for the browser). Scaling a tall, text-heavy panel
// forced the browser to repaint it on every frame, which made it feel slow.
export const ModalShell = ({ onClose, maxWidth = "max-w-2xl", children }: ModalShellProps) => (
    <>
        {/* Backdrop */}
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-opacity-50 backdrop-blur-sm z-50"
            onClick={onClose}
        />

        {/* Panel (the wrapper lets clicks fall through to the backdrop) */}
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ type: "spring", damping: 26, stiffness: 380 }}
                className={`pointer-events-auto w-full ${maxWidth} max-h-[90dvh] overflow-y-auto bg-white rounded-2xl shadow-2xl will-change-transform`}
            >
                {children}
            </motion.div>
        </div>
    </>
);
