import { createSlice } from "@reduxjs/toolkit";

// Initial States
const initialState = {
  _id: null,
  fullname: "",
  username: "",
  email: "",
  role: null,

  auth: false,
  authStatus: "checking",
};

const unauthenticatedState = {
  ...initialState,
  authStatus: "unauthenticated",
};

// User Slice
export const userSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    setUser: (state, action) => {
      const { _id, fullname, username, email, role, auth } =
        action.payload;

      state._id = _id;
      state.fullname = fullname;
      state.username = username;
      state.email = email;
      state.role = role;

      state.auth = Boolean(auth);

      state.authStatus = auth
        ? "authenticated"
        : "unauthenticated";
    },

    resetUser: () => ({
      ...unauthenticatedState,
    }),
  },
});

export const { setUser, resetUser } = userSlice.actions;

export default userSlice.reducer;