import React, { useState, useCallback } from "react";
import Peep from "react-peeps";
import {
    Accessories, BustPose, Face, FacialHair, Hair,
    AccessoryType, BustPoseType, FaceType, FacialHairType, HairType,
    SittingPose, SittingPoseType, StandingPose, StandingPoseType
} from "react-peeps";
import { useProvider } from "../utils/contextProvider";
import { useAuth } from "../utils/authContext";
import { adjustPeepsViewbox, distinguishBodyViewbox } from "../utils/viewbox";
import ColorModal from "./colorModal";

type PieceSectionKeys = 'Hair' | 'Body' | 'Face' | 'FacialHair' | 'Accessories';

const sections: { key: PieceSectionKeys; emoji: string; label: string }[] = [
    { key: 'Hair', emoji: '💇', label: 'Cabelo' },
    { key: 'Face', emoji: '😊', label: 'Rosto' },
    { key: 'FacialHair', emoji: '🧔', label: 'Barba' },
    { key: 'Body', emoji: '👕', label: 'Corpo' },
    { key: 'Accessories', emoji: '🎩', label: 'Acess.' },
];

const getPieces = (section: PieceSectionKeys): string[] => {
    switch (section) {
        case 'Hair': return Object.keys(Hair);
        case 'Body': return [...Object.keys(BustPose), ...Object.keys(SittingPose), ...Object.keys(StandingPose)];
        case 'Face': return Object.keys(Face);
        case 'FacialHair': return Object.keys(FacialHair);
        case 'Accessories': return Object.keys(Accessories);
        default: return [];
    }
};

const renderPiece = (section: PieceSectionKeys, piece: string) => {
    switch (section) {
        case 'Hair': return React.createElement(Hair[piece as HairType]);
        case 'Body': return React.createElement(
            BustPose[piece as BustPoseType] ||
            SittingPose[piece as SittingPoseType] ||
            StandingPose[piece as StandingPoseType]
        );
        case 'Face': return React.createElement(Face[piece as FaceType]);
        case 'FacialHair': return React.createElement(FacialHair[piece as FacialHairType]);
        case 'Accessories': return React.createElement(Accessories[piece as AccessoryType]);
    }
};

const getViewbox = (section: PieceSectionKeys, piece: string): string => {
    switch (section) {
        case 'Accessories': return '-75 -125 500 400';
        case 'Body': return distinguishBodyViewbox(piece);
        case 'Hair': return '0 -100 550 750';
        case 'FacialHair': return '-50 -100 500 400';
        case 'Face': return '0 -20 300 400';
        default: return '0 0 500 500';
    }
};

const getPickedPiece = (section: PieceSectionKeys, state: any): string => {
    switch (section) {
        case 'Hair': return state.pickedHair;
        case 'Body': return state.pickedBody;
        case 'Face': return state.pickedFace;
        case 'FacialHair': return state.pickedFacialHair;
        case 'Accessories': return state.pickedAccessory;
        default: return '';
    }
};

const getDispatchKey = (section: PieceSectionKeys): string => {
    switch (section) {
        case 'Hair': return 'SET_HAIR';
        case 'Body': return 'SET_BODY';
        case 'Face': return 'SET_FACE';
        case 'FacialHair': return 'SET_FACIAL_HAIR';
        case 'Accessories': return 'SET_ACCESSORY';
        default: return '';
    }
};

export const CharacterCreator: React.FC = () => {
    const { state, dispatch } = useProvider();
    const { saveAvatar } = useAuth();
    const [activeSection, setActiveSection] = useState<PieceSectionKeys>('Hair');
    const [saving, setSaving] = useState(false);

    const {
        pickedAccessory, pickedBody, pickedFace, pickedFacialHair, pickedHair,
        strokeColor, isFrameTransparent, backgroundBasicColor,
    } = state;

    const pieces = getPieces(activeSection);
    const pickedPiece = getPickedPiece(activeSection, state);

    const handleSelect = useCallback((piece: string) => {
        dispatch({ type: getDispatchKey(activeSection) as any, payload: piece });
    }, [activeSection, dispatch]);

    const handleShuffle = useCallback(() => {
        const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
        dispatch({ type: 'SET_HAIR', payload: pick(Object.keys(Hair)) });
        dispatch({ type: 'SET_BODY', payload: pick([...Object.keys(BustPose), ...Object.keys(SittingPose), ...Object.keys(StandingPose)]) });
        dispatch({ type: 'SET_FACE', payload: pick(Object.keys(Face)) });
        dispatch({ type: 'SET_FACIAL_HAIR', payload: pick(Object.keys(FacialHair)) });
        dispatch({ type: 'SET_ACCESSORY', payload: pick(Object.keys(Accessories)) });
    }, [dispatch]);

    const handleConfirm = useCallback(async () => {
        setSaving(true);
        try {
            await saveAvatar({
                pickedHair, pickedBody, pickedFace, pickedFacialHair, pickedAccessory,
                strokeColor, backgroundBasicColor, isFrameTransparent,
            });
        } catch { } finally {
            setSaving(false);
        }
        dispatch({ type: 'SET_CHARACTER_CREATED', payload: true });
    }, [saveAvatar, dispatch, pickedHair, pickedBody, pickedFace, pickedFacialHair, pickedAccessory, strokeColor, backgroundBasicColor, isFrameTransparent]);

    return (
        <div
            style={{
                minHeight: '100dvh',
                background: 'var(--bg-primary)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                padding: '12px',
                fontFamily: '"Itim", cursive',
                boxSizing: 'border-box',
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
            }}
        >
            <div style={{
                background: 'var(--bg-card)',
                border: '3px solid var(--border-main)',
                borderRadius: 20,
                boxShadow: '5px 5px 0 var(--border-main)',
                padding: '16px 14px',
                width: '100%',
                maxWidth: 540,
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: 0,
                marginTop: 8,
                marginBottom: 24,
            }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 14 }}>
                    <h1 style={{
                        fontFamily: '"Gochi Hand", cursive',
                        fontSize: 'clamp(1.3rem, 5vw, 1.8rem)',
                        margin: '0 0 4px',
                        color: 'var(--text-primary)',
                    }}>
                        Crie seu personagem
                    </h1>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                        Personalize seu avatar
                    </p>
                </div>

                {/* Preview + Colors — horizontal on mobile */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    marginBottom: 14,
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                }}>
                    <div style={{
                        width: 120,
                        height: 120,
                        borderRadius: '50%',
                        border: '3px solid var(--border-main)',
                        overflow: 'hidden',
                        background: '#FFD55A',
                        boxShadow: '4px 4px 0 var(--border-main)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                    }}>
                        <Peep
                            style={{ width: 120, height: 120 }}
                            accessory={pickedAccessory}
                            body={pickedBody}
                            face={pickedFace}
                            hair={pickedHair}
                            facialHair={pickedFacialHair}
                            strokeColor={strokeColor}
                            viewBox={adjustPeepsViewbox(pickedBody)}
                            wrapperBackground={isFrameTransparent ? undefined : (backgroundBasicColor as string)}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600, minWidth: 42 }}>Corpo</span>
                            <ColorModal type="Foreground" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600, minWidth: 42 }}>Fundo</span>
                            <ColorModal type="Background" />
                        </div>
                    </div>
                </div>

                {/* Section Tabs — scrollable, compact */}
                <div style={{
                    display: 'flex',
                    gap: 6,
                    marginBottom: 10,
                    overflowX: 'auto',
                    paddingBottom: 4,
                    scrollbarWidth: 'none',
                    WebkitOverflowScrolling: 'touch',
                    msOverflowStyle: 'none',
                }}>
                    {sections.map(s => (
                        <button
                            key={s.key}
                            onClick={() => setActiveSection(s.key)}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 2,
                                padding: '7px 10px',
                                border: `2.5px solid ${activeSection === s.key ? 'var(--border-main)' : 'var(--border-light)'}`,
                                borderRadius: 10,
                                background: activeSection === s.key ? 'var(--text-primary)' : 'var(--bg-card)',
                                cursor: 'pointer',
                                flexShrink: 0,
                                transition: 'all 0.15s',
                                fontFamily: '"Itim", cursive',
                                boxShadow: activeSection === s.key ? '2px 2px 0 #FFD55A' : 'none',
                                minWidth: 52,
                            }}>
                            <span style={{ fontSize: 16, lineHeight: 1 }}>{s.emoji}</span>
                            <span style={{
                                fontSize: '0.62rem',
                                lineHeight: 1,
                                color: activeSection === s.key ? '#FFD55A' : 'var(--text-muted)',
                                fontWeight: activeSection === s.key ? 'bold' : 'normal',
                            }}>
                                {s.label}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Piece Grid — FIXED: proper height, scrollable, fills available space */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))',
                    gap: 6,
                    /* KEY FIX: explicit height, not max-height that collapses on mobile */
                    height: 'min(42vh, 240px)',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    padding: '4px 2px',
                    marginBottom: 14,
                    scrollbarWidth: 'thin',
                    border: '1.5px solid var(--border-faint)',
                    borderRadius: 12,
                    background: 'var(--bg-input)',
                    WebkitOverflowScrolling: 'touch',
                    /* Ensure grid doesn't shrink */
                    alignContent: 'start',
                }}>
                    {pieces.map(piece => (
                        <button
                            key={piece}
                            onClick={() => handleSelect(piece)}
                            title={piece}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                /* Fixed size prevents collapse */
                                width: '100%',
                                aspectRatio: '1 / 1',
                                minHeight: 60,
                                border: pickedPiece === piece
                                    ? '2.5px solid var(--border-main)'
                                    : '2px solid var(--border-light)',
                                borderRadius: 10,
                                background: pickedPiece === piece ? '#FFD55A' : 'var(--bg-card)',
                                cursor: 'pointer',
                                padding: 4,
                                boxSizing: 'border-box',
                                transition: 'all 0.12s',
                                overflow: 'hidden',
                                boxShadow: pickedPiece === piece ? '2px 2px 0 var(--border-main)' : 'none',
                            }}>
                            <svg
                                viewBox={getViewbox(activeSection, piece)}
                                width="50"
                                height="50"
                                style={{ overflow: 'visible', display: 'block', flexShrink: 0 }}
                            >
                                {renderPiece(activeSection, piece)}
                            </svg>
                        </button>
                    ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8 }}>
                    <button
                        onClick={handleShuffle}
                        style={{
                            flex: 1,
                            padding: '12px 8px',
                            border: '2.5px solid var(--border-main)',
                            borderRadius: 10,
                            background: 'var(--bg-card)',
                            cursor: 'pointer',
                            fontFamily: '"Itim", cursive',
                            fontSize: '0.9rem',
                            color: 'var(--text-primary)',
                            transition: 'all 0.15s',
                        }}>
                        🎲 Aleatório
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={saving}
                        style={{
                            flex: 2,
                            padding: '12px 16px',
                            border: '2.5px solid var(--border-main)',
                            borderRadius: 10,
                            background: saving ? 'var(--text-muted)' : 'var(--text-primary)',
                            color: '#FFD55A',
                            cursor: saving ? 'not-allowed' : 'pointer',
                            fontFamily: '"Gochi Hand", cursive',
                            fontSize: '1.05rem',
                            boxShadow: saving ? 'none' : '3px 3px 0 #FFD55A, 3px 3px 0 2px var(--border-main)',
                            transition: 'all 0.15s',
                            opacity: saving ? 0.6 : 1,
                        }}>
                        {saving ? 'Salvando...' : '✅ Confirmar'}
                    </button>
                </div>
            </div>
        </div>
    );
};