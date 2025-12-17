import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import CodeEditor from '../components/Editor';
import { setRoomId } from '../store/roomSlice';
import type { RootState } from '../store/store';

const Room: React.FC = () => {
    const { roomId } = useParams<{ roomId: string }>();
    const dispatch = useDispatch();
    const isConnected = useSelector((state: RootState) => state.room.isConnected);

    useEffect(() => {
        if (roomId) {
            dispatch(setRoomId(roomId));
        }
    }, [roomId, dispatch]);

    return (
        <div style={{ padding: '20px' }}>
            <header style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Room: {roomId}</h2>
                <span style={{ color: isConnected ? 'green' : 'red' }}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                </span>
            </header>
            {roomId && <CodeEditor roomId={roomId} />}
        </div>
    );
};

export default Room;
