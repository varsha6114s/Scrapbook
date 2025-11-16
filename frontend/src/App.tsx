import { useState } from 'react';

function App() {
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedElement, setSelectedElement] = useState(null);
  const [dragging, setDragging] = useState(null);
  
  // Mock project data with state
  const [project, setProject] = useState({
    title: 'My Scrapbook',
    pages: [
      {
        id: 1,
        elements: [
          { id: 1, type: 'text', content: 'Welcome to AI Scrapbook!', x: 100, y: 100, width: 300, height: 50 },
          { id: 2, type: 'text', content: 'Drag me around!', x: 100, y: 200, width: 200, height: 40 },
          { id: 3, type: 'image', url: 'https://via.placeholder.com/200x150/FF6B6B/FFFFFF?text=Image+1', x: 350, y: 100, width: 200, height: 150 },
        ]
      },
      {
        id: 2,
        elements: [
          { id: 4, type: 'text', content: 'Page 2 - Click to edit!', x: 150, y: 150, width: 250, height: 50 },
          { id: 5, type: 'image', url: 'https://via.placeholder.com/200x150/4ECDC4/FFFFFF?text=Image+2', x: 200, y: 250, width: 200, height: 150 },
        ]
      }
    ]
  });

  // Add new page
  const addPage = () => {
    setProject({
      ...project,
      pages: [...project.pages, {
        id: Date.now(),
        elements: [
          { id: Date.now(), type: 'text', content: 'New Page!', x: 200, y: 200, width: 200, height: 50 }
        ]
      }]
    });
    setCurrentPage(project.pages.length);
  };

  // Add text element
  const addTextElement = () => {
    const newElement = {
      id: Date.now(),
      type: 'text',
      content: 'New Text',
      x: 50 + Math.random() * 100,
      y: 50 + Math.random() * 100,
      width: 200,
      height: 50
    };
    
    const updatedPages = [...project.pages];
    updatedPages[currentPage].elements.push(newElement);
    setProject({ ...project, pages: updatedPages });
  };

  // Add image element
  const addImageElement = () => {
    const colors = ['FF6B6B', '4ECDC4', 'FFD93D', '6BCB77', '9B59B6'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    const newElement = {
      id: Date.now(),
      type: 'image',
      url: `https://via.placeholder.com/200x150/${randomColor}/FFFFFF?text=Image`,
      x: 100 + Math.random() * 100,
      y: 100 + Math.random() * 100,
      width: 200,
      height: 150
    };
    
    const updatedPages = [...project.pages];
    updatedPages[currentPage].elements.push(newElement);
    setProject({ ...project, pages: updatedPages });
  };

  // Delete element
  const deleteElement = (elementId) => {
    const updatedPages = [...project.pages];
    updatedPages[currentPage].elements = updatedPages[currentPage].elements.filter(el => el.id !== elementId);
    setProject({ ...project, pages: updatedPages });
    setSelectedElement(null);
  };

  // Handle drag start
  const handleDragStart = (e, element) => {
    setDragging({
      id: element.id,
      startX: e.clientX - element.x,
      startY: e.clientY - element.y
    });
    setSelectedElement(element.id);
  };

  // Handle drag
  const handleDrag = (e) => {
    if (!dragging) return;
    
    const updatedPages = [...project.pages];
    const elementIndex = updatedPages[currentPage].elements.findIndex(el => el.id === dragging.id);
    
    if (elementIndex !== -1) {
      updatedPages[currentPage].elements[elementIndex].x = e.clientX - dragging.startX;
      updatedPages[currentPage].elements[elementIndex].y = e.clientY - dragging.startY;
      setProject({ ...project, pages: updatedPages });
    }
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDragging(null);
  };

  return (
    <div 
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#111827',
        color: 'white',
        fontFamily: 'system-ui, sans-serif'
      }}
      onMouseMove={handleDrag}
      onMouseUp={handleDragEnd}
    >
      {/* Header */}
      <header style={{
        background: '#1f2937',
        padding: '20px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
          🎨 AI Scrapbook Builder - Interactive Demo
        </h1>
        <p style={{ fontSize: '14px', color: '#9ca3af', margin: '5px 0 0 0' }}>
          Project: {project.title} • Page {currentPage + 1} of {project.pages.length} • {project.pages[currentPage].elements.length} elements
        </p>
      </header>

      {/* Main Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Sidebar */}
        <aside style={{
          width: '250px',
          background: '#1f2937',
          padding: '20px',
          overflowY: 'auto'
        }}>
          <h3 style={{ fontWeight: 'bold', marginBottom: '15px' }}>📄 Pages</h3>
          {project.pages.map((page, idx) => (
            <div
              key={page.id}
              onClick={() => setCurrentPage(idx)}
              style={{
                background: currentPage === idx ? '#3b82f6' : '#374151',
                padding: '15px',
                borderRadius: '8px',
                marginBottom: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                border: currentPage === idx ? '2px solid #60a5fa' : '2px solid transparent'
              }}
            >
              <p style={{ fontSize: '14px', margin: 0, fontWeight: 'bold' }}>Page {idx + 1}</p>
              <p style={{ fontSize: '12px', color: '#9ca3af', margin: '5px 0 0 0' }}>
                {page.elements.length} elements
              </p>
            </div>
          ))}
          <button 
            onClick={addPage}
            style={{
              width: '100%',
              marginTop: '10px',
              background: '#3b82f6',
              color: 'white',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.background = '#2563eb'}
            onMouseOut={(e) => e.target.style.background = '#3b82f6'}
          >
            + Add Page
          </button>
        </aside>

        {/* Canvas Area */}
        <main style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
          background: '#111827'
        }}>
          <div style={{
            width: '600px',
            height: '800px',
            background: 'white',
            borderRadius: '8px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Canvas Elements */}
            {project.pages[currentPage].elements.map((element) => (
              <div
                key={element.id}
                onMouseDown={(e) => handleDragStart(e, element)}
                onClick={() => setSelectedElement(element.id)}
                style={{
                  position: 'absolute',
                  left: `${element.x}px`,
                  top: `${element.y}px`,
                  width: `${element.width}px`,
                  height: `${element.height}px`,
                  padding: element.type === 'text' ? '10px' : '0',
                  background: element.type === 'text' ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  border: selectedElement === element.id ? '3px solid #3b82f6' : '2px dashed rgba(59, 130, 246, 0.3)',
                  borderRadius: '4px',
                  color: '#1f2937',
                  fontSize: '16px',
                  fontWeight: element.type === 'text' ? 'bold' : 'normal',
                  cursor: 'move',
                  userSelect: 'none',
                  transition: 'border 0.2s',
                  boxShadow: selectedElement === element.id ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none'
                }}
              >
                {element.type === 'text' && element.content}
                {element.type === 'image' && (
                  <img 
                    src={element.url} 
                    alt="Canvas element"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px', pointerEvents: 'none' }}
                  />
                )}
              </div>
            ))}
            
            {/* Empty state */}
            {project.pages[currentPage].elements.length === 0 && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                color: '#9ca3af'
              }}>
                <p style={{ fontSize: '24px', marginBottom: '10px' }}>📄</p>
                <p style={{ fontSize: '16px' }}>Empty canvas</p>
                <p style={{ fontSize: '14px' }}>Add elements from the right sidebar</p>
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar */}
        <aside style={{
          width: '280px',
          background: '#1f2937',
          padding: '20px',
          overflowY: 'auto'
        }}>
          <h3 style={{ fontWeight: 'bold', marginBottom: '15px' }}>➕ Add Elements</h3>
          
          <button 
            onClick={addTextElement}
            style={{
              width: '100%',
              background: '#10b981',
              color: 'white',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              marginBottom: '10px',
              fontWeight: 'bold',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.background = '#059669'}
            onMouseOut={(e) => e.target.style.background = '#10b981'}
          >
            📝 Add Text
          </button>
          
          <button 
            onClick={addImageElement}
            style={{
              width: '100%',
              background: '#f59e0b',
              color: 'white',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              marginBottom: '20px',
              fontWeight: 'bold',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.background = '#d97706'}
            onMouseOut={(e) => e.target.style.background = '#f59e0b'}
          >
            🖼️ Add Image
          </button>

          <h3 style={{ fontWeight: 'bold', marginBottom: '15px', marginTop: '20px' }}>🎨 AI Tools</h3>
          
          <button style={{
            width: '100%',
            background: '#8b5cf6',
            color: 'white',
            padding: '12px',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            marginBottom: '10px',
            fontWeight: 'bold',
            opacity: 0.6
          }}>
            🤖 AI Layout (Backend Required)
          </button>
          
          <button style={{
            width: '100%',
            background: '#8b5cf6',
            color: 'white',
            padding: '12px',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            marginBottom: '10px',
            fontWeight: 'bold',
            opacity: 0.6
          }}>
            ✍️ AI Caption (Backend Required)
          </button>

          <div style={{ marginTop: '30px' }}>
            <h3 style={{ fontWeight: 'bold', marginBottom: '15px' }}>📊 Elements ({project.pages[currentPage].elements.length})</h3>
            {project.pages[currentPage].elements.map((el) => (
              <div 
                key={el.id} 
                onClick={() => setSelectedElement(el.id)}
                style={{
                  background: selectedElement === el.id ? '#3b82f6' : '#374151',
                  padding: '12px',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  border: selectedElement === el.id ? '2px solid #60a5fa' : '2px solid transparent'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 'bold', margin: 0 }}>
                      {el.type === 'text' ? '📝' : '🖼️'} {el.type}
                    </p>
                    <p style={{ color: '#9ca3af', margin: '5px 0 0 0', fontSize: '11px' }}>
                      {el.type === 'text' ? el.content.substring(0, 20) : 'Image'} • ({el.x}, {el.y})
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteElement(el.id);
                    }}
                    style={{
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '6px 10px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Footer */}
      <footer style={{
        background: '#1f2937',
        padding: '12px',
        textAlign: 'center',
        fontSize: '12px',
        color: '#9ca3af'
      }}>
        ✅ Frontend Working • 🖱️ Drag Elements • ➕ Add/Delete • 📄 Multi-page • No Backend Required
      </footer>
    </div>
  );
}

export default App;
