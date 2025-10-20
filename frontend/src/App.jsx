import { useState } from 'react';
import FileUpload from './FileUpload';
import ModelTrainer from './ModelTrainer';
import './App.css';

function App() {
  // State to manage the UI flow
  const [isFileUploaded, setIsFileUploaded] = useState(false);
  const [columns, setColumns] = useState([]);

  // This function is passed to FileUpload and is called on a successful upload
  const handleUploadSuccess = (uploadedColumns) => {
    console.log('[App] handleUploadSuccess called with:', uploadedColumns);
    // Defensive: ensure we always store an array
    const cols = Array.isArray(uploadedColumns) ? uploadedColumns : (uploadedColumns ? [uploadedColumns] : []);
    setColumns(cols);
    setIsFileUploaded(cols.length > 0);
  };

  return (
    <div className="App">
      <h1>ML Platform Frontend</h1>
      <p>
        Welcome! Please upload a dataset to begin.
      </p>
      <hr />
      
      {/* The FileUpload component. When a file is uploaded successfully, 
        it will call handleUploadSuccess.
      */}
      <FileUpload onUploadSuccess={handleUploadSuccess} />
      <hr />
      
      {/* The ModelTrainer component. It will only be displayed after
        isFileUploaded becomes true.
      */}
      {isFileUploaded && <ModelTrainer columns={columns} />}
    </div>
  );
}

export default App;