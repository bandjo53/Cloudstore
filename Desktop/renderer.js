const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const containerForFiles = document.querySelector('.container_for_files');
let selectedFileName = null;


// Отображение списка 
function displayFiles(rawFiles) {
  containerForFiles.innerHTML = '';
  if (!rawFiles.length) {
    containerForFiles.textContent = 'Файлы не найдены';
    containerForFiles.style.textAlign = 'center';
    containerForFiles.style.padding = '30px';
    selectedFileName = null;
    return;
  }

  const list = document.createElement('div');
  list.classList.add('file-list');

  rawFiles.forEach(file => {
    const fileItem = document.createElement('div');
    fileItem.style.color = '#FFFFFF';
    fileItem.classList.add('file-item');
    fileItem.style.cursor = 'pointer';
    fileItem.style.padding = '6px 10px';

    const name = document.createElement('div');
    name.classList.add('file-name');
    name.textContent = file.name;

    const size = document.createElement('div');
    size.classList.add('file-size');
    size.textContent = file.size;

    const date = document.createElement('div');
    date.classList.add('file-date');
    date.textContent = file.date;

	 if (file.date && file.date !== '—') {
	  const d = new Date(file.date);
	  // Опции для форматирования
	  const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
	  // Локаль русская "ru-RU"
	  date.textContent = d.toLocaleDateString('ru-RU', options);
	} else {
	  date.textContent = '—';
	}

	fileItem.style.borderRadius = '20px';
    fileItem.appendChild(name);
    fileItem.appendChild(size);
    fileItem.appendChild(date);

    fileItem.addEventListener('click', () => {
      containerForFiles.querySelectorAll('.file-item.selected').forEach(el => {
        el.classList.remove('selected');
        el.style.backgroundColor = '';
      });
      fileItem.classList.add('selected');
      fileItem.style.backgroundColor = '#003500'; // зелёная подсветка
      selectedFileName = file.name;
      console.log('Выбран файл:', selectedFileName);
    });

    list.appendChild(fileItem);
  });
  containerForFiles.appendChild(list);
}


// Обработка выбранных локально файлов
function handleFiles(files) {
  let localFiles = Array.from(files).map(file => ({
    name: file.name,
    size: file.size + ' байт',
    type: file.type,
    date: '—' 
  }));
  displayFiles(localFiles);
}


// Обработчик кнопок 
document.querySelectorAll('.bottom').forEach(button => {
  button.addEventListener('click', () => {
    const action = button.getAttribute('data-action');
    switch (action) {
      case 'download': handleDownload(); break;
      case 'rename':   handleRename(); break;
      case 'delete':   handleDelete(); break;
      case 'copy':     console.log('Copy не реализовано'); break;
      case 'paste':    console.log('Paste не реализовано'); break;
      default: console.log(`Действие ${action} не реализовано`);
    }
  });
});


// ALL
function fetchAndDisplayFiles() {
  fetch('/api/All')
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


// UPLOAD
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

fileInput.addEventListener('change', () => {
  handleFiles(fileInput.files);
  uploadFiles(fileInput.files);
});

// Клик по зоне
dropzone.addEventListener('click', () => {
  fileInput.click();
});


// DOWNLOAD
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


// RENAME FILE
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


// DELETE FILE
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


// Автоматическая настройка высоты контейнера
function adjustContainerHeight() {
  const container = document.querySelector('.container_under_head');
  if (!container) return;
  const containerTop = container.getBoundingClientRect().top;
  const windowHeight = window.innerHeight;
  const newHeight = windowHeight - containerTop - 12;
  container.style.height = (newHeight)  + 'px';
  container.style.borderRadius = '20px';
  container.style.border = '2px solid rgba(1,1,1,0.45)';
}

// Вызовы при загрузке и ресайзе окна
window.addEventListener('load', () => {
  fetchAndDisplayFiles();
  adjustContainerHeight();
});
window.addEventListener('resize', adjustContainerHeight);
