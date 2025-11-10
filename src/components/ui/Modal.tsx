import { ReactNode } from "react";

interface ModalProps {
    children: ReactNode;
    onClose: () => void;
}

const Modal = ({ children, onClose }: ModalProps) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/50 p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full p-6 relative">
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 font-bold text-lg"
                >
                    ✕
                </button>
                {children}
            </div>
        </div>
    );
};

export default Modal;
