// context/ModalContext.js
import React, { createContext, useCallback, useContext, useState } from "react";
import ModableModal from "../components/modals/modable";

const ModalContext = createContext();

export const useGlobalModal = () => useContext(ModalContext);

export const ModalProvider = ({ children }) => {
    const [visible, setVisible] = useState(false);
    const [modalProps, setModalProps] = useState({
        title: "",
        description: "",
        btnOneTitle: "OK",
        btnTwoTitle: "",
        onSubmit: () => { },
        onSecondSubmit: () => { },
        isLoading: false,
        note: "",
    });

    const showModal = useCallback((props) => {
        setModalProps(props);
        setVisible(true);
    }, []);

    const hideModal = useCallback(() => {
        setVisible(false);
    }, []);

    return (
        <ModalContext.Provider value={{ showModal, hideModal }}>
            {children}

            {/* Always mounted, no wrapper view */}
            <ModableModal
                visible={visible}
                setModalVisible={setVisible}
                title={modalProps.title}
                description={modalProps.description}
                btnOneTitle={modalProps.btnOneTitle}
                btnTwoTitle={modalProps.btnTwoTitle}
                onSubmit={modalProps.onSubmit}
                onSecondSubmit={modalProps.onSecondSubmit}
                isLoading={modalProps.isLoading}
                note={modalProps.note}
            />
        </ModalContext.Provider>
    );
};
