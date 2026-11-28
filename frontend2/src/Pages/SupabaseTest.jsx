
import { useEffect } from "react";
import { supabase } from "../config/supabaseClient";

const SupabaseTest = () => {

    useEffect(() => {

        const testConnection = async () => {

            const { data, error } = await supabase
                .auth.getSession();

            if (error) {
                console.error("Connection failed:", error.message);
            } else {
                console.log("Supabase connection successful!");
                console.log("Session:", data.session);
            }
        };

        testConnection();

    }, []);

    return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
            <h1>Supabase Connection Testing...</h1>
        </div>
    );
};

export default SupabaseTest;
