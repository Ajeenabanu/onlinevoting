import React from 'react';
import './LogoutModal.css';
import SecurityIcon from '@mui/icons-material/Security';
import CloseIcon from '@mui/icons-material/Close';

const LogoutModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-backdrop" onClick={onClose}></div>
      <div className="modal-container">
        <button className="modal-close" onClick={onClose}><CloseIcon /></button>
        
        <div className="modal-header">
           <div className="icon-wrapper">
             <SecurityIcon />
           </div>
           <h3>TERMINATE_SESSION</h3>
        </div>

        <div className="modal-body">
           <p>You are about to securely terminate the current administrative session. All unsaved changes in the <strong>VOTE_CORE</strong> will be cached to the vault.</p>
        </div>

        <div className="modal-footer">
           <button className="btn-secondary" onClick={onClose}>ABORT_EXIT</button>
           <button className="btn-primary" onClick={onConfirm}>CONFIRM_LOGOUT</button>
        </div>
      </div>
    </div>
  );
};

export default LogoutModal;