import { useEffect, useState } from "react";
import { HiArrowDownTray } from "react-icons/hi2";
import { motion, AnimatePresence } from "framer-motion";

const InstallButton = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();

    const { outcome } = await deferredPrompt.userChoice;

    console.log("Install outcome:", outcome);

    setDeferredPrompt(null);
  };

  return (
    <AnimatePresence>
      {deferredPrompt && (
        <motion.button
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.03 }}
          onClick={handleInstall}
          className="
            flex items-center gap-2
            px-4 py-2
            rounded-xl
            bg-gradient-to-r from-blue-600 to-cyan-500
            hover:from-blue-700 hover:to-cyan-600
            text-white text-sm font-medium
            shadow-lg shadow-blue-500/20
            transition-all duration-300
          "
        >
          <HiArrowDownTray size={18} />
          <span className="hidden sm:block">
            Install
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default InstallButton;