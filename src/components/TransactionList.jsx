import { useState } from 'react';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function TransactionList({ transactions, onEdit, darkMode }) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (transaction) => {
    if (!window.confirm(`Tem certeza que deseja excluir "${transaction.description}"?`)) {
      return;
    }

    try {
      setDeletingId(transaction.id);
      await deleteDoc(doc(db, 'transactions', transaction.id));
      alert('Transação excluída com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir transação:', error);
      alert('Erro ao excluir transação. Tente novamente.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    return date.toDate().toLocaleDateString('pt-BR');
  };

  const formatAmount = (amount) => {
    return amount.toFixed(2).replace('.', ',');
  };

  const getCategoryLabel = (category) => {
    const categories = {
      alimentacao: 'Alimentação',
      transporte: 'Transporte',
      moradia: 'Moradia',
      saude: 'Saúde',
      educacao: 'Educação',
      lazer: 'Lazer',
      salario: 'Salário',
      freelance: 'Freelance',
      investimentos: 'Investimentos',
      outros: 'Outros'
    };
    return categories[category] || category;
  };

  const getCategoryIcon = (category) => {
    const icons = {
      alimentacao: '🍽️',
      transporte: '🚗',
      moradia: '🏠',
      saude: '🏥',
      educacao: '📚',
      lazer: '🎮',
      salario: '💼',
      freelance: '💻',
      investimentos: '📈',
      outros: '📋'
    };
    return icons[category] || '📋';
  };

  if (transactions.length === 0) {
    return (
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-8 rounded-lg shadow-lg text-center`}>
        <div className="text-6xl mb-4">💸</div>
        <h3 className="text-xl font-semibold mb-2">Nenhuma transação encontrada</h3>
        <p className="text-gray-500">
          Comece adicionando sua primeira transação clicando no botão "+" abaixo.
        </p>
      </div>
    );
  }

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg overflow-hidden`}>
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold">
          Transações ({transactions.length})
        </h2>
      </div>
      
      <div className="divide-y divide-gray-200">
        {transactions.map((transaction) => (
          <div 
            key={transaction.id} 
            className={`p-4 transaction-item ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 flex-1">
                <div className={`p-3 rounded-full ${
                  transaction.type === 'receita' 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}>
                  {transaction.type === 'receita' ? '📈' : getCategoryIcon(transaction.category)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium truncate">
                      {transaction.description}
                    </h3>
                    <p className={`font-bold text-lg ${
                      transaction.type === 'receita' 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {transaction.type === 'receita' ? '+' : '-'}R$ {formatAmount(transaction.amount)}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span>{getCategoryLabel(transaction.category)}</span>
                      <span>•</span>
                      <span>{formatDate(transaction.date)}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onEdit(transaction)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(transaction)}
                        disabled={deletingId === transaction.id}
                        className="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50"
                      >
                        {deletingId === transaction.id ? (
                          <div className="spinner w-4 h-4"></div>
                        ) : (
                          'Excluir'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}