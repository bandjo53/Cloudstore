const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const containerForFiles = document.querySelector('.container_for_files');
let selectedFileName = null;


const search_clickzone = document.getElementById('search_clickzone');

search_clickzone.addEventListener('input', (event) => {
    
    const query = event.target.value;
    
    console.log('Пользователь ищет:', query);
    Search(query);
});


function Search(query) {
    fetch(`http://localhost/api/search?name=${encodeURIComponent(query)}`)
    .then(res => {
      if (!res.ok) throw new Error('Ошибка поиска: ' + res.status);
      return res.json(); 
    })
    .then(data => {
      const preparedFiles = data.files.map(file => ({
        name: file.name, 
        size: '—',
        date: '—'
      }));
      displayFiles(preparedFiles);
    })
    .catch(err => {
      console.error('Ошибка поиска:', err);
    });
}

getVersion()
fetchAndDisplayFiles();
function fetchAndDisplayFiles() {
  fetch('http://localhost/api/All')
    .then(res => {
      if (!res.ok) throw new Error('Ошибка загрузки списка файлов: ' + res.status);
      return res.json();
    })
    .then(files => {
      const preparedFiles = files.map(arr => ({
        name: arr[0],
        size: arr[1] + ' байт',
        date: arr[2] || '—'
      }));
      displayFiles(preparedFiles);
    })
    .catch(err => {
      containerForFiles.textContent = err.message;
      console.error(err);
      selectedFileName = null;
    });
}

function uploadFiles(files) {
  if (files.length === 0) return;
  const formData = new FormData();
  for (let i = 0; i < files.length; i++) {
    formData.append('file', files[i]);
  }
  fetch('/api/upload', {
    method: 'POST',
    body: formData,
  })
    .then(res => {
      if (!res.ok) throw new Error('Ошибка загрузки: ' + res.status);
      return res.text();
    })
    .then(() => {
      fetchAndDisplayFiles();
      fileInput.value = '';   
    })
    .catch(err => console.error('Ошибка upload:', err));
}

function handleDownload() {
  if (!selectedFileName) {
    alert('Пожалуйста, выберите файл для скачивания!');
    return;
  }
  downloadFile(selectedFileName);
}

function downloadFile(fileName) {
  fetch(`/api/download?file=${encodeURIComponent(fileName)}`)
    .then(res => {
      if (!res.ok) throw new Error('Ошибка скачивания: ' + res.status);
      return res.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    })
    .catch(err => console.error('Ошибка download:', err));
}

function handleRename() {
  const oldName = prompt('Введите текущее имя файла');
  if (!oldName) {
    console.log('Исходное имя не указано');
    return;
  }
  const newName = prompt('Введите новое имя файла');
  if (!newName) {
    console.log('Новое имя не указано');
    return;
  }
  fetch('https://109.126.5.255:8080/api/rename', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ oldName, newName }),
  })
    .then(res => {
      if (!res.ok) throw new Error('Ошибка переименования: ' + res.status);
      return res.json();
    })
    .then(data => {
      console.log('Переименование успешно:', data);
      fetchAndDisplayFiles();
    })
    .catch(err => console.error('Ошибка при запросе:', err));
}

function handleDelete() {
  const fileName = prompt('Введите имя файла для удаления');
  if (!fileName) {
    console.log('Имя файла не указано');
    return;
  }
  if (!confirm(`Удалить файл "${fileName}"?`)) return;
  fetch('/api/delete', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName }),
  })
    .then(res => {
      if (!res.ok) throw new Error('Ошибка удаления: ' + res.status);
      return res.json();
    })
    .then(() => {
      fetchAndDisplayFiles();
    })
    .catch(err => console.error('Ошибка удаления:', err));
}

