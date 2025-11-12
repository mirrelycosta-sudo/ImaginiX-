import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, isUserCurrentlyApproved, ApprovalDuration } from '../services/authService';

const AdminPanel: React.FC = () => {
  const { approveUser, rejectUser, isAdmin, getAllUsers: fetchAllNonAdminUsersFromContext } = useAuth(); // Renamed getAllUsers for clarity
  const [users, setUsers] = useState<User[]>([]); // This will hold all non-admin users
  const [loading, setLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [showApproveDurationPicker, setShowApproveDurationPicker] = useState<string | null>(null); // Stores email of user being approved
  const [bulkApproveDuration, setBulkApproveDuration] = useState<ApprovalDuration | ''>('');


  const fetchUsers = () => {
    if (isAdmin) {
      setUsers(fetchAllNonAdminUsersFromContext()); // Now fetching *all* non-admin users
    }
  };

  useEffect(() => {
    fetchUsers();
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]); // Only re-run when isAdmin changes or if users change (implicit through fetchUsers)

  const handleApprove = (email: string, duration: ApprovalDuration) => {
    approveUser(email, duration);
    setShowApproveDurationPicker(null); // Close picker after approval
    fetchUsers(); // Re-fetch to update the list after action
  };

  const handleReject = (email: string) => {
    if (window.confirm(`Tem certeza que deseja rejeitar o usuário ${email}?`)) {
      rejectUser(email);
      fetchUsers(); // Re-fetch to update the list after action
    }
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allUserEmails = users.map(user => user.email);
      setSelectedUsers(new Set(allUserEmails));
    } else {
      setSelectedUsers(new Set());
    }
  };

  const handleSelectUser = (email: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const newSelectedUsers = new Set(selectedUsers);
    if (event.target.checked) {
      newSelectedUsers.add(email);
    } else {
      newSelectedUsers.delete(email);
    }
    setSelectedUsers(newSelectedUsers);
  };

  const handleBulkApprove = () => {
    if (selectedUsers.size === 0) {
      alert('Por favor, selecione pelo menos um usuário para aprovar.');
      return;
    }
    if (!bulkApproveDuration) {
      alert('Por favor, selecione uma duração para a aprovação em massa.');
      return;
    }

    if (window.confirm(`Aprovar ${selectedUsers.size} usuários selecionados por ${bulkApproveDuration}?`)) {
      selectedUsers.forEach(email => approveUser(email, bulkApproveDuration));
      setSelectedUsers(new Set()); // Clear selection
      setBulkApproveDuration(''); // Clear duration
      fetchUsers(); // Re-fetch
    }
  };

  const handleBulkReject = () => {
    if (selectedUsers.size === 0) {
      alert('Por favor, selecione pelo menos um usuário para rejeitar.');
      return;
    }
    if (window.confirm(`Tem certeza que deseja rejeitar ${selectedUsers.size} usuários selecionados?`)) {
      selectedUsers.forEach(email => rejectUser(email));
      setSelectedUsers(new Set()); // Clear selection
      fetchUsers(); // Re-fetch
    }
  };


  const formatApprovalEndDate = (timestamp?: number) => {
    if (timestamp === Number.MAX_SAFE_INTEGER) {
      return 'Infinito';
    }
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return <div className="text-center text-cyber-text">Carregando usuários...</div>;
  }

  if (!isAdmin) {
    return <div className="text-center text-red-500">Acesso negado. Apenas administradores podem ver este painel.</div>;
  }

  // The `users` state now contains all non-admin users, no need to filter further
  const allNonAdminUsers = users;

  return (
    <div className="card p-6 md:p-8 max-w-5xl mx-auto mt-10">
      <h2 className="card-title mb-6 text-center">Painel de Administração</h2>
      <p className="text-center text-cyber-text-secondary mb-8">
        Gerencie a aprovação de todos os usuários.
      </p>

      {allNonAdminUsers.length === 0 ? (
        <p className="text-center text-gray-500">Nenhum usuário registrado para gerenciar.</p>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4 space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-2">
              <label htmlFor="bulkApproveDuration" className="text-cyber-text text-sm">Aprovar Selecionados por:</label>
              <select
                id="bulkApproveDuration"
                className="input-neon bg-gray-800 appearance-none pr-8 py-1.5 text-cyber-primary shadow-glow-sm"
                value={bulkApproveDuration}
                onChange={(e) => setBulkApproveDuration(e.target.value as ApprovalDuration)}
              >
                <option value="" disabled hidden>Selecione a Duração</option>
                <option value="3_days">3 Dias</option>
                <option value="30_days">30 Dias</option>
                <option value="6_months">6 Meses</option>
                <option value="1_year">1 Ano</option>
                <option value="infinite">Infinito</option>
              </select>
              <button
                onClick={handleBulkApprove}
                className="btn-neon text-sm px-4 py-1.5"
                disabled={selectedUsers.size === 0 || bulkApproveDuration === ''}
              >
                Aprovar
              </button>
            </div>
            <button
              onClick={handleBulkReject}
              className="btn-outline text-sm px-4 py-1.5 text-red-500 border-red-500 hover:bg-red-500 hover:text-cyber-bg shadow-glow-sm"
              disabled={selectedUsers.size === 0}
            >
              Rejeitar Selecionados
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-cyber-primary/30 shadow-glow-sm">
            <table className="min-w-full bg-gray-900 ">
              <thead>
                <tr className="bg-gray-800 text-cyber-primary border-b border-cyber-primary/30">
                  <th className="px-4 py-2 text-left w-1/12">
                    <input
                      type="checkbox"
                      className="form-checkbox h-4 w-4 text-cyber-primary bg-gray-700 border-gray-600 rounded focus:ring-cyber-primary"
                      onChange={handleSelectAll}
                      checked={selectedUsers.size === users.length && users.length > 0}
                    />
                  </th>
                  <th className="px-4 py-2 text-left w-4/12">Email</th>
                  <th className="px-4 py-2 text-center w-2/12">Status</th>
                  <th className="px-4 py-2 text-center w-2/12">Expira em</th>
                  <th className="px-4 py-2 text-center w-3/12">Ações</th>
                </tr>
              </thead>
              <tbody>
                {allNonAdminUsers.map((user, index) => (
                  <tr key={user.email} className={`border-t border-cyber-primary/20 ${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-900'}`}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        className="form-checkbox h-4 w-4 text-cyber-primary bg-gray-700 border-gray-600 rounded focus:ring-cyber-primary"
                        checked={selectedUsers.has(user.email)}
                        onChange={(e) => handleSelectUser(user.email, e)}
                      />
                    </td>
                    <td className="px-4 py-3 text-cyber-text">{user.email}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full shadow-glow-sm
                        ${isUserCurrentlyApproved(user) ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'}`}>
                        {isUserCurrentlyApproved(user) ? 'Aprovado' : 'Pendente/Expirado'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-cyber-text-secondary">
                      {formatApprovalEndDate(user.approvalEndDate)}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-2">
                        {showApproveDurationPicker === user.email ? (
                          <>
                            <select
                              className="input-neon bg-gray-700 appearance-none pr-6 py-1 text-cyber-primary text-sm shadow-glow-sm"
                              onChange={(e) => handleApprove(user.email, e.target.value as ApprovalDuration)}
                              defaultValue=""
                            >
                              <option value="" disabled hidden>Duração</option>
                              <option value="3_days">3 Dias</option>
                              <option value="30_days">30 Dias</option>
                              <option value="6_months">6 Meses</option>
                              <option value="1_year">1 Ano</option>
                              <option value="infinite">Infinito</option>
                            </select>
                            <button
                              onClick={() => setShowApproveDurationPicker(null)}
                              className="text-gray-400 hover:text-white text-lg"
                              title="Cancelar"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setShowApproveDurationPicker(user.email)}
                            className="btn-neon text-xs px-3 py-1"
                            title="Aprovar Usuário"
                          >
                            Aprovar
                          </button>
                        )}
                        <button
                          onClick={() => handleReject(user.email)}
                          className="btn-outline text-xs px-3 py-1 text-red-500 border-red-500 hover:bg-red-500 hover:text-cyber-bg shadow-glow-sm"
                          title="Rejeitar Usuário"
                        >
                          Rejeitar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminPanel;