import React, { useState, useEffect, useRef } from 'react';

export default function FriendsDropdown({ friends, setFriends }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [friendToRemove, setFriendToRemove] = useState(null);
  const dropdownRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    fetch('/api/friends', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : { friends: [] }))
      .then((data) => {
        if (Array.isArray(data.friends)) {
          setFriends(data.friends);
        }
      })
      .catch(() => {});
  }, [setFriends]);

  useEffect(() => {
    function handleClickOutside(e) {
      const clickedDropdown = dropdownRef.current && dropdownRef.current.contains(e.target);
      const clickedModal = modalRef.current && modalRef.current.contains(e.target);
      if (!clickedDropdown && !clickedModal) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`, {
          credentials: 'include',
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          setStatusMsg(
            res.status === 401
              ? 'Session expired. Please log in again.'
              : `Search unavailable (${res.status}). Restart backend server.`
          );
          setSearchResults([]);
          return;
        }
        const data = await res.json();
        const available = (data.users || []).filter((u) => !friends.includes(u));
        setSearchResults(available);
      } catch {
        setStatusMsg('Search request failed.');
        setSearchResults([]);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, friends]);

  const handleAddFriend = async (nameToAdd) => {
    setStatusMsg('');
    try {
      const res = await fetch('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ friendName: nameToAdd }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.msg || 'Could not add friend.');
        return;
      }
      setFriends(data.friends);
      setSearchQuery('');
      setSearchResults([]);
    } catch {
      setStatusMsg('Failed to add friend.');
    }
  };

  const confirmRemoveFriend = async () => {
    if (!friendToRemove) return;
    try {
      const res = await fetch(`/api/friends/${encodeURIComponent(friendToRemove)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setFriends(data.friends);
      }
    } finally {
      setFriendToRemove(null);
    }
  };

  return (
    <>
      <div className="position-relative d-inline-block" ref={dropdownRef}>
        <button
          type="button"
          className="btn btn-outline-warning btn-sm dropdown-toggle fw-semibold"
          onClick={() => {
            setIsOpen((prev) => !prev);
            setStatusMsg('');
          }}
        >
          Friends ({friends.length})
        </button>

        {isOpen && (
          <div
            className="dropdown-menu dropdown-menu-lg-end show bg-dark text-light border-secondary p-2 shadow"
            style={{ minWidth: '260px', maxWidth: 'calc(100vw - 2rem)', zIndex: 1050 }}
          >
            {friends.map((friend) => (
              <div
                key={friend}
                className="d-flex justify-content-between align-items-center px-2 py-1 border-bottom border-secondary"
              >
                <span>{friend}</span>
                <button
                  type="button"
                  className="btn btn-sm text-danger fw-bold py-0 px-2"
                  aria-label={`Remove ${friend}`}
                  onClick={() => setFriendToRemove(friend)}
                >
                  ×
                </button>
              </div>
            ))}

            <div className={friends.length > 0 ? 'pt-2' : ''}>
              <input
                type="text"
                className="form-control form-control-sm bg-dark text-light border-secondary"
                placeholder="Look up username to add..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setStatusMsg('');
                }}
              />

              {searchResults.length > 0 && (
                <div className="list-group mt-1">
                  {searchResults.map((user) => (
                    <button
                      key={user}
                      type="button"
                      className="list-group-item list-group-item-action bg-dark text-light border-secondary py-1 px-2 d-flex justify-content-between align-items-center small"
                      onClick={() => handleAddFriend(user)}
                    >
                      <span>{user}</span>
                      <span className="badge bg-warning text-dark">+ Add</span>
                    </button>
                  ))}
                </div>
              )}

              {searchQuery.trim() && searchResults.length === 0 && !statusMsg && (
                <div className="text-light-muted small mt-1 px-1">No matching users found</div>
              )}

              {statusMsg && <div className="text-danger small mt-1 px-1">{statusMsg}</div>}
            </div>
          </div>
        )}
      </div>

      {friendToRemove && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)', zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-sm" ref={modalRef}>
            <div className="modal-content bg-dark text-light border-secondary">
              <div className="modal-body text-center pt-4">
                <p className="mb-0">
                  Remove <strong>{friendToRemove}</strong> from friends list?
                </p>
              </div>
              <div className="modal-footer border-secondary justify-content-center">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setFriendToRemove(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={confirmRemoveFriend}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}