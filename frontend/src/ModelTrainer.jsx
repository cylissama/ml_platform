import { useState, useEffect } from 'react';

// We receive the column names from the parent component (App.jsx)
function ModelTrainer({ columns = [] }) {
  const [selectedModel, setSelectedModel] = useState('decision_tree');
  const [targetColumn, setTargetColumn] = useState('');
  const [trainingResult, setTrainingResult] = useState('');

  // When columns prop changes, set a sensible default target column
  useEffect(() => {
    console.log('[ModelTrainer] received columns prop:', columns);
    if (Array.isArray(columns) && columns.length > 0) {
      // If current target is empty or not in the new columns, choose the last column
      if (!targetColumn || !columns.includes(targetColumn)) {
        setTargetColumn(columns[columns.length - 1]);
      }
    } else {
      setTargetColumn('');
    }
  }, [columns, targetColumn]);

  const handleTrain = () => {
    setTrainingResult('Training in progress...');
    fetch('http://localhost:5000/api/train', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: selectedModel,
        target: targetColumn,
      }),
      credentials: 'include'
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        setTrainingResult(`Error: ${data.error}`);
      } else {
        setTrainingResult(`${data.message} Accuracy: ${data.accuracy.toFixed(2)}%`);
      }
    });
  };

  return (
    <div>
      <h2>Train a Model</h2>
      {/* Target Column Selection */}
      <div>
        <label htmlFor="target">Select Target Column: </label>
        <select id="target" value={targetColumn} onChange={e => setTargetColumn(e.target.value)}>
          {columns.map(col => <option key={col} value={col}>{col}</option>)}
        </select>
      </div>

      {/* Model Selection */}
      <div>
        <label htmlFor="model">Select Model: </label>
        <select id="model" value={selectedModel} onChange={e => setSelectedModel(e.target.value)}>
          <option value="decision_tree">Decision Tree</option>
          <option value="logistic_regression">Logistic Regression</option>
          <option value="random_forest">Random Forest</option>
          <option value="svm">Support Vector Machine (SVM)</option>
          <option value="boosting">Gradient Boosting</option>
          <option value="bagging">Bagging</option>
        </select>
      </div>

      <button onClick={handleTrain}>Train Model</button>
      {trainingResult && <p><strong>{trainingResult}</strong></p>}
    </div>
  );
}

export default ModelTrainer;