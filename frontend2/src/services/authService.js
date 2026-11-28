
import { supabase } from "../config/supabaseClient";

// SIGNUP
export const signupUser = async (username, email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        username: username.trim()
      }
    }
  });

  if (error) {
    console.error("Signup Error:", error.message);
    throw error;
  }

  return data;
};

// LOGIN
export const loginUser = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });

  if (error) {
    console.error("Login Error:", error.message);
    throw error;
  }

  return data;
};

// LOGOUT
export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Logout Error:", error.message);
    throw error;
  }

  return true;
};
