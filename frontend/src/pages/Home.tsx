import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUsername } from '../store/roomSlice';

const Home: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [joinRoomId, setJoinRoomId] = useState('');
    const [name, setName] = useState('');

    const handleCreateRoom = async () => {
        if (!name.trim()) return alert("Please enter your name");
        dispatch(setUsername(name));
        try {
            const response = await fetch('http://localhost:8000/api/rooms', {
                method: 'POST',
            });
            const data = await response.json();
            navigate(`/room/${data.roomId}`);
        } catch (error) {
            console.error('Failed to create room', error);
        }
    };

    const handleJoinRoom = () => {
        if (!name.trim()) return alert("Please enter your name");
        if (joinRoomId) {
            dispatch(setUsername(name));
            navigate(`/room/${joinRoomId}`);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '20px' }}>
            <h1>Pair Programming App</h1>

            <input
                type="text"
                placeholder="Enter Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: '10px', fontSize: '1rem', width: '250px' }}
            />

            <button onClick={handleCreateRoom} style={{ padding: '10px 20px', fontSize: '1.2rem' }}>
                Create Room
            </button>

            <div style={{ display: 'flex', gap: '10px' }}>
                <input
                    type="text"
                    placeholder="Enter Room ID"
                    value={joinRoomId}
                    onChange={(e) => setJoinRoomId(e.target.value)}
                    style={{ padding: '10px' }}
                />
                <button onClick={handleJoinRoom} style={{ padding: '10px 20px' }}>
                    Join Room
                </button>
            </div>
        </div>
    );
};

export default Home;
