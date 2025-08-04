import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import TransactionModal from './TransactionModal';
import TransactionList from './TransactionList';
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [filters, setFilters] = useState({
    type: 'all',
    category: 'all',
    search: '',
  });

  // Buscar transações do usuário em tempo real
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', currentUser.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const transactionsData = [];
      snapshot.forEach((doc) => {
        transactionsData.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      setTransactions(transactionsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Calcular totais
  const totals = transactions.reduce(
    (acc, transaction) => {
      if (transaction.type === 'receita') {
        acc.income += transaction.amount;
      } else {
        acc.expense += transaction.amount;
      }
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const balance = totals.income - totals.expense;

  // Filtrar transações
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesType =
      filters.type === 'all' || transaction.type === filters.type;
    const matchesCategory =
      filters.category === 'all' || transaction.category === filters.category;
    const matchesSearch = transaction.description
      .toLowerCase()
      .includes(filters.search.toLowerCase());

    return matchesType && matchesCategory && matchesSearch;
  });

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erro no logout:', error);
      alert('Erro ao fazer logout');
    }
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTransaction(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${
        darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
      } transition-colors duration-300`}
    >
      {/* Header */}
      <header className={`${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-md`}>
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">💰</span>
              <h1 className="text-xl font-bold text-blue-600">
                Gestão Financeira
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-full ${
                  darkMode
                    ? 'bg-gray-700 text-yellow-300'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                {darkMode ? '☀️' : '🌙'}
              </button>

              <div className="flex items-center space-x-2">
                <img
                  src={currentUser.photoURL}
                  alt="Avatar"
                  className="w-8 h-8 rounded-full"
                />
                <span className="hidden sm:block text-sm font-medium">
                  {currentUser.displayName}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors text-sm"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Resumo Financeiro */}
        <div
          className={`${
            darkMode ? 'bg-gray-800' : 'bg-white'
          } p-6 rounded-lg shadow-lg mb-6 fade-in`}
        >
          <h2 className="text-xl font-semibold mb-4">Resumo Financeiro</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              className={`p-4 rounded-lg ${
                darkMode ? 'bg-green-900' : 'bg-green-100'
              } border-l-4 border-green-500`}
            >
              <p className="text-sm opacity-75">Receitas</p>
              <p className="text-2xl font-bold text-green-600">
                R$ {totals.income.toFixed(2).replace('.', ',')}
              </p>
            </div>
            <div
              className={`p-4 rounded-lg ${
                darkMode ? 'bg-red-900' : 'bg-red-100'
              } border-l-4 border-red-500`}
            >
              <p className="text-sm opacity-75">Despesas</p>
              <p className="text-2xl font-bold text-red-600">
                R$ {totals.expense.toFixed(2).replace('.', ',')}
              </p>
            </div>
            <div
              className={`p-4 rounded-lg ${
                darkMode ? 'bg-blue-900' : 'bg-blue-100'
              } border-l-4 border-blue-500`}
            >
              <p className="text-sm opacity-75">Saldo</p>
              <p
                className={`text-2xl font-bold ${
                  balance >= 0 ? 'text-blue-600' : 'text-red-600'
                }`}
              >
                R$ {balance.toFixed(2).replace('.', ',')}
              </p>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div
          className={`${
            darkMode ? 'bg-gray-800' : 'bg-white'
          } p-4 rounded-lg shadow-lg mb-6`}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tipo</label>
              <select
                value={filters.type}
                onChange={(e) =>
                  setFilters({ ...filters, type: e.target.value })
                }
                className={`w-full p-2 border rounded-lg ${
                  darkMode
                    ? 'bg-gray-700 border-gray-600'
                    : 'bg-white border-gray-300'
                }`}
              >
                <option value="all">Todos</option>
                <option value="receita">Receitas</option>
                <option value="despesa">Despesas</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Categoria
              </label>
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value })
                }
                className={`w-full p-2 border rounded-lg ${
                  darkMode
                    ? 'bg-gray-700 border-gray-600'
                    : 'bg-white border-gray-300'
                }`}
              >
                <option value="all">Todas</option>
                <option value="alimentacao">Alimentação</option>
                <option value="transporte">Transporte</option>
                <option value="moradia">Moradia</option>
                <option value="saude">Saúde</option>
                <option value="educacao">Educação</option>
                <option value="lazer">Lazer</option>
                <option value="salario">Salário</option>
                <option value="freelance">Freelance</option>
                <option value="investimentos">Investimentos</option>
                <option value="outros">Outros</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Buscar</label>
              <input
                type="text"
                placeholder="Descrição..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                className={`w-full p-2 border rounded-lg ${
                  darkMode
                    ? 'bg-gray-700 border-gray-600'
                    : 'bg-white border-gray-300'
                }`}
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={() =>
                  setFilters({ type: 'all', category: 'all', search: '' })
                }
                className="w-full bg-gray-500 text-white p-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Limpar Filtros
              </button>
            </div>
          </div>
        </div>

        {/* Lista de Transações */}
        <TransactionList
          transactions={filteredTransactions}
          onEdit={handleEditTransaction}
          darkMode={darkMode}
        />

        {/* Botão Adicionar */}
        <button
          onClick={() => setShowModal(true)}
          className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all add-button z-50"
        >
          <span className="text-2xl">+</span>
        </button>

        {/* Modal */}
        {showModal && (
          <TransactionModal
            onClose={handleCloseModal}
            editingTransaction={editingTransaction}
            darkMode={darkMode}
          />
        )}
      </main>
    </div>
  );
}
