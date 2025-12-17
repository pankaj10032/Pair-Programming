import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface RoomState {
    roomId: string | null;
    code: string;
    authorTags: string[];
    username: string;
    isConnected: boolean;
    status: 'idle' | 'loading' | 'failed';
}

const initialState: RoomState = {
    roomId: null,
    code: "// Start coding here...",
    authorTags: [],
    username: "Anonymous",
    isConnected: false,
    status: 'idle',
};

export const roomSlice = createSlice({
    name: 'room',
    initialState,
    reducers: {
        setRoomId: (state, action: PayloadAction<string>) => {
            state.roomId = action.payload;
        },
        setCode: (state, action: PayloadAction<string>) => {
            state.code = action.payload;
        },
        setAuthorTags: (state, action: PayloadAction<string[]>) => {
            state.authorTags = action.payload;
        },
        setUsername: (state, action: PayloadAction<string>) => {
            state.username = action.payload;
        },
        setRoomState: (state, action: PayloadAction<{ code: string; authorTags: string[] }>) => {
            state.code = action.payload.code;
            state.authorTags = action.payload.authorTags;
        },
        setConnected: (state, action: PayloadAction<boolean>) => {
            state.isConnected = action.payload;
        },
    },
});

export const { setRoomId, setCode, setAuthorTags, setUsername, setRoomState, setConnected } = roomSlice.actions;

export default roomSlice.reducer;
