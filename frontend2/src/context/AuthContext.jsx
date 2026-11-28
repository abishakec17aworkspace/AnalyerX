
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { supabase } from "../config/supabaseClient";


// Create Context
const AuthContext = createContext(null);


export const AuthProvider = ({ children }) => {

    // Store logged-in user
    const [user, setUser] = useState(null);

    // Store authentication session
    const [session, setSession] = useState(null);

    // Check authentication loading
    const [loading, setLoading] = useState(true);


    useEffect(() => {

        // Listen for authentication changes
        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange(
            (_event, session) => {

                setSession(session);

                setUser(session?.user ?? null);

                setLoading(false);
            }
        );


        // Get existing session when application starts
        const initializeAuth = async () => {

            const { data, error } = await supabase.auth.getSession();

            if (!error) {

                setSession(data.session);

                setUser(data.session?.user ?? null);

            }

            setLoading(false);
        };


        initializeAuth();


        // Cleanup listener
        return () => {
            subscription.unsubscribe();
        };

    }, []);


    return (
        <AuthContext.Provider
            value={{
                user,
                session,
                loading,
                isAuthenticated: !!user
            }}
        >
            {children}
        </AuthContext.Provider>
    );

};


// Custom Hook
export const useAuth = () => useContext(AuthContext);
