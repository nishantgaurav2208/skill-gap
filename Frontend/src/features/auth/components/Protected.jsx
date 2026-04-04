import { useAuth } from "../hooks/useAuth";
import { Navigate, useLocation } from "react-router";
import React, { useState } from 'react'

const Protected = ({children}) => {
    const { loading, user, handleLogout } = useAuth()
    const [isOpen, setIsOpen] = useState(false)
    const location = useLocation()

    if(loading){
        return (<main><h1>Loading...</h1></main>)
    }

    if(!user){
        return <Navigate to={'/login'} />
    }
    
    return (
        <>
            {location.pathname === '/' && (
                <div style={{
                    position: 'absolute',
                top: '10px',
                left: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                zIndex: 1000
            }}>
                <button 
                    onClick={() => setIsOpen(!isOpen)}
                    style={{
                        background: 'transparent',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '40px',
                        height: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '24px',
                        transition: 'transform 0.3s ease',
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                    }}
                >
                    &gt;
                </button>
                
                {isOpen && (
                    <button
                        onClick={handleLogout}
                        style={{
                            background: 'rgb(126, 70, 215)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '10px 20px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                        }}
                    >
                        Logout
                    </button>
                )}
            </div>
            )}
            {children}
        </>
    )
}

export default Protected