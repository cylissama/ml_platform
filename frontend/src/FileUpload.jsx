import { useState } from 'react';

// This component receives onUploadSuccess as a prop from App.jsx
function FileUpload({ onUploadSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setUploadStatus(''); // Reset status on new file selection
  };

  const handleUpload = () => {
    if (!selectedFile) {
      setUploadStatus('Please select a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);

    setUploadStatus('Uploading...');

    fetch('http://localhost:5000/api/upload', {
      method: 'POST',
      body: formData,
      // include credentials so Flask session cookie is set in the browser
      credentials: 'include',
    })
    .then(response => {
      if (!response.ok) {
        return response.text().then(text => {
          throw new Error(`Server responded with ${response.status}: ${text}`);
        });
      }
      return response.json();
    })
    .then(data => {
      if (data.error) {
        setUploadStatus(`Error: ${data.error}`);
      } else {
        setUploadStatus(data.message);
        // Normalize columns coming from the server and log for debugging
        const cols = Array.isArray(data.columns) ? data.columns : (data.columns ? [data.columns] : []);
        console.log('[FileUpload] upload succeeded, server data:', data);
        console.log('[FileUpload] normalized columns:', cols);
        // Only call parent handler if present
        if (typeof onUploadSuccess === 'function') {
          onUploadSuccess(cols);
        } else {
          console.warn('[FileUpload] onUploadSuccess is not a function');
        }
      }
    })
    .catch(error => {
      console.error('Error uploading the file:', error);
      setUploadStatus(`Upload failed: ${error.message}`);
    });
  };

  return (
    <div>
      <h2>1. Upload Your Dataset</h2>
      <input type="file" onChange={handleFileChange} accept=".csv, .txt, .xls, .xlsx" />
      <button onClick={handleUpload}>Upload</button>
      {uploadStatus && <p>Status: {uploadStatus}</p>}
    </div>
  );
}

export default FileUpload;