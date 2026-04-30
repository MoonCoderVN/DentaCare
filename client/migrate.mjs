import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import babel from '@babel/core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SOURCE_DIR = path.resolve(__dirname, '../../Dental-Clinic-main');
const TARGET_DIR = path.resolve(__dirname, 'src');

function transformContent(content, filePath) {
  // Replace next/link
  content = content.replace(/import\s+(?:{\s*Link\s*}|Link)\s+from\s+['"]next\/link['"]/g, 'import { Link } from "react-router-dom"');
  content = content.replace(/import\s+Link\s+from\s+['"]next\/link['"]/g, 'import { Link } from "react-router-dom"');
  
  // Replace next/navigation
  content = content.replace(/import\s+{([^}]*)}\s+from\s+['"]next\/navigation['"]/g, (match, imports) => {
    let replaced = imports;
    replaced = replaced.replace(/\buseRouter\b/g, 'useNavigate');
    replaced = replaced.replace(/\busePathname\b/g, 'useLocation');
    return `import { ${replaced} } from "react-router-dom"`;
  });
  content = content.replace(/\buseRouter\(\)/g, 'useNavigate()');
  content = content.replace(/\brouter\.push\(/g, 'navigate('); // Assuming const router = useNavigate() or const navigate = useNavigate() gets adapted below
  content = content.replace(/const\s+router\s*=\s*useNavigate\(\)/g, 'const navigate = useNavigate()');

  // Alias @/components -> relative or absolute
  content = content.replace(/['"]@\/components\//g, (match) => {
    // Determine relative path based on target dir
    // This is a naive attempt, better to use absolute mapping if project supports it, but client uses standard Vite.
    // Vite supports alias if configured, let's just configure `@` in vite so we don't have to rewrite imports!
    return match; // We will configure Vite instead.
  });

  content = content.replace(/['"]@\/lib\//g, ' "@/lib/'); // keep alias
  content = content.replace(/['"]@\/hooks\//g, ' "@/hooks/'); // keep alias

  // Babel to strip TS
  try {
    const output = babel.transformSync(content, {
      filename: filePath,
      presets: [
        ["@babel/preset-typescript", { isTSX: true, allExtensions: true }]
      ],
      plugins: ["@babel/plugin-syntax-jsx"],
      retainLines: true,
      compact: false,
    });
    return output.code;
  } catch (err) {
    console.error("Babel transform failed for", filePath, err);
    return content;
  }
}

function copyAndTransform(srcPath, destPath) {
  const content = fs.readFileSync(srcPath, 'utf8');
  const transformed = transformContent(content, srcPath);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, transformed, 'utf8');
  console.log(`Transformed: ${destPath}`);
}

function processDirectory(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    if (entry.isDirectory()) {
      processDirectory(srcPath, path.join(destDir, entry.name));
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      const isTsx = entry.name.endsWith('.tsx');
      let destName = entry.name;
      if (isTsx) destName = entry.name.replace('.tsx', '.jsx');
      else destName = entry.name.replace('.ts', '.js');

      const destPath = path.join(destDir, destName);
      copyAndTransform(srcPath, destPath);
    } else if (entry.isFile()) {
        const destPath = path.join(destDir, entry.name);
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 1. Copy Components
processDirectory(
  path.join(SOURCE_DIR, 'components/ui'),
  path.join(TARGET_DIR, 'components/ui')
);
processDirectory(
  path.join(SOURCE_DIR, 'components/layout'),
  path.join(TARGET_DIR, 'components/layout')
);

// 2. Chatbot Widget
copyAndTransform(
  path.join(SOURCE_DIR, 'components/chatbot-widget.tsx'),
  path.join(TARGET_DIR, 'components/chatbot/ChatbotWidget.jsx')
);

// 3. Lib & Hooks
processDirectory(
  path.join(SOURCE_DIR, 'lib'),
  path.join(TARGET_DIR, 'lib')
);
processDirectory(
  path.join(SOURCE_DIR, 'hooks'),
  path.join(TARGET_DIR, 'hooks')
);

// 4. Pages (Patient, Doctor, Admin)
const roles = ['patient', 'doctor', 'admin'];
roles.forEach(role => {
  const roleDir = path.join(SOURCE_DIR, `app/(dashboard)/${role}`);
  if (!fs.existsSync(roleDir)) return;
  
  const folders = fs.readdirSync(roleDir, { withFileTypes: true });
  folders.forEach(folder => {
    if (folder.isDirectory()) {
      const pagePath = path.join(roleDir, folder.name, 'page.tsx');
      if (fs.existsSync(pagePath)) {
        // e.g. DoctorSchedule.jsx
        const componentName = role.charAt(0).toUpperCase() + role.slice(1) + 
                              folder.name.charAt(0).toUpperCase() + folder.name.slice(1) + 'Page.jsx';
        copyAndTransform(pagePath, path.join(TARGET_DIR, 'pages', role, componentName));
      }
    }
  });
});

console.log("Migration complete.");
