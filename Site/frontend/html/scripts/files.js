function displayFiles(rawFiles) {
  containerForFiles.innerHTML = '';
  if (!rawFiles.length) {
    containerForFiles.textContent = 'Файлы не найдены';
    containerForFiles.style.textAlign = 'center';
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
    fileItem.style.padding = '1px 10px';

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
	  const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
	  date.textContent = d.toLocaleDateString('ru-RU', options);
	} else {
	  date.textContent = '—';
	}

	fileItem.style.borderRadius = '2px';
    fileItem.appendChild(name);
    fileItem.appendChild(size);
    fileItem.appendChild(date);

    fileItem.addEventListener('click', () => {
      containerForFiles.querySelectorAll('.file-item.selected').forEach(el => {
        el.classList.remove('selected');
        file.add('selected');
        el.style.backgroundColor = '';
      });
      fileItem.classList.add('selected');
      fileItem.style.backgroundColor = '#16161638'; 
      selectedFileName = file.name;
      console.log('Выбран файл:', selectedFileName);
    });

    list.appendChild(fileItem);
  });
  containerForFiles.appendChild(list);
}

function handleFiles(files) {
  let localFiles = Array.from(files).map(file => ({
    name: file.name,
    size: file.size + ' байт',
    type: file.type,
    date: '—' 
  }));
  displayFiles(localFiles);
}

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