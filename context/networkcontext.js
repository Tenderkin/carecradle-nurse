import NetInfo from '@react-native-community/netinfo';
import { createContext, useContext, useEffect, useState } from "react";
import NetworkModal from '../components/modals/network';

const NetworkContext = createContext(undefined);

export const useNetwork = () => {
    const context = useContext(NetworkContext);
    if (context === undefined) throw new Error('useNetwork must be within/wrapped by Network Provider');
    return context;
};

export const NetworkProvider = ({ children }) => {
    const [isConnected, setIsConnected] = useState(true);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => setIsConnected(state.isConnected));
        return () => unsubscribe();
    }, []);

    return (
        <NetworkContext.Provider value={{ isConnected }}>
            {children}
            <NetworkModal />
        </NetworkContext.Provider>
    )

}