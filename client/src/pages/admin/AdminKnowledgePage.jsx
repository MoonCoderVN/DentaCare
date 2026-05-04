import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Plus, Pencil, Trash2, Database, FileText,
  MessageSquare, BookOpen, Upload, File, CheckCircle2,
  XCircle, Clock, Loader2, FileSpreadsheet, FileType2, Eye, Search
} from "lucide-react";
import { AdminPageHeader, AdminStatCard, AdminToolbar, AdminSearchBox, AdminEmptyState, AdminLoadingState } from "@/components/admin/AdminUI";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";

const categories = [
  { value: "general",    label: "Thông tin chung" },
  { value: "services",   label: "Dịch vụ" },
  { value: "procedures", label: "Quy trình điều trị" },
  { value: "aftercare",  label: "Chăm sóc sau điều trị" },
  { value: "faq",        label: "Câu hỏi thường gặp" },
  { value: "pricing",    label: "Bảng giá" },
];

const STATUS_CONFIG = {
  pending:    { label: "Chờ xử lý",  icon: Clock,        cls: "text-yellow-500" },
  processing: { label: "Đang xử lý", icon: Loader2,      cls: "text-blue-500 animate-spin" },
  completed:  { label: "Hoàn thành", icon: CheckCircle2, cls: "text-green-500" },
  failed:     { label: "Thất bại",   icon: XCircle,      cls: "text-red-500" },
};

function FileIcon({ name }) {
  const ext = name?.split(".").pop()?.toLowerCase();
  if (ext === "pdf")                        return <FileType2     className="h-4 w-4 text-red-500" />;
  if (["xlsx","xls","csv"].includes(ext))   return <FileSpreadsheet className="h-4 w-4 text-green-600" />;
  return <File className="h-4 w-4 text-blue-500" />;
}

export default function AdminKnowledgePage() {
  // ── Knowledge entries state ──────────────────────────────────────
  const [items,          setItems]          = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [searchTerm,     setSearchTerm]     = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sourceFilter,   setSourceFilter]   = useState("all");
  const [previewItem,    setPreviewItem]    = useState(null);
  const [testQuery,      setTestQuery]      = useState("");
  const [testLoading,    setTestLoading]    = useState(false);
  const [testResult,     setTestResult]     = useState(null);
  const [showAddDialog,  setShowAddDialog]  = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedItem,   setSelectedItem]   = useState(null);
  const [formData, setFormData] = useState({ title: "", content: "", category: "general", keywords: "" });

  // ── Upload state (inside Add dialog) ────────────────────────────
  const [addMode,        setAddMode]        = useState("manual"); // "manual" | "upload"
  const [uploadFile,     setUploadFile]     = useState(null);
  const [uploadCategory, setUploadCategory] = useState("general");
  const [uploading,      setUploading]      = useState(false);
  const [dragOver,       setDragOver]       = useState(false);
  const fileInputRef = useRef(null);

  // ── Documents list state ─────────────────────────────────────────
  const [documents,      setDocuments]      = useState([]);

  useEffect(() => { fetchKnowledge(); }, [categoryFilter, sourceFilter]);
  useEffect(() => {
    fetchDocuments();
    const interval = setInterval(fetchDocuments, 5000);
    return () => clearInterval(interval);
  }, []);

  // ── API calls ───────────────────────────────────────────────────
  const fetchKnowledge = async () => {
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== "all") params.append("category", categoryFilter);
      if (sourceFilter !== "all") params.append("source", sourceFilter);
      const res = await axiosInstance.get(`/knowledge?${params.toString()}`);
      setItems(res.data.data || []);
    } catch { toast.error("Lỗi khi tải dữ liệu"); }
    finally { setLoading(false); }
  };

  const fetchDocuments = async () => {
    try {
      const res = await axiosInstance.get("/knowledge/documents");
      setDocuments(res.data.data || []);
    } catch { /* silent */ }
  };

  const handleAddItem = async () => {
    if (!formData.title || !formData.content) { toast.error("Vui lòng nhập tiêu đề và nội dung"); return; }
    try {
      await axiosInstance.post("/knowledge", {
        ...formData,
        keywords: formData.keywords.split(",").map((k) => k.trim()).filter(Boolean),
      });
      toast.success("Đã thêm mục kiến thức mới");
      setShowAddDialog(false);
      resetForm();
      fetchKnowledge();
    } catch { toast.error("Lỗi khi thêm"); }
  };

  const handleEditItem = async () => {
    if (!selectedItem) return;
    try {
      await axiosInstance.put(`/knowledge/${selectedItem._id}`, {
        ...formData,
        keywords: formData.keywords.split(",").map((k) => k.trim()).filter(Boolean),
      });
      toast.success("Đã cập nhật"); setShowEditDialog(false); resetForm(); fetchKnowledge();
    } catch { toast.error("Lỗi khi cập nhật"); }
  };

  const handleDeleteItem = async (id) => {
    if (!confirm("Xóa mục kiến thức này?")) return;
    try { await axiosInstance.delete(`/knowledge/${id}`); toast.success("Đã xóa"); fetchKnowledge(); }
    catch { toast.error("Lỗi khi xóa"); }
  };

  const toggleItemStatus = async (item) => {
    try { await axiosInstance.put(`/knowledge/${item._id}`, { isActive: !item.isActive }); fetchKnowledge(); }
    catch { toast.error("Lỗi khi cập nhật"); }
  };

  const resetForm = () => {
    setFormData({ title: "", content: "", category: "general", keywords: "" });
    setSelectedItem(null);
  };

  const openEditDialog = (item) => {
    setSelectedItem(item);
    setFormData({ title: item.title, content: item.content, category: item.category, keywords: item.keywords.join(", ") });
    setShowEditDialog(true);
  };

  // ── File upload helpers ─────────────────────────────────────────
  const handleFileSelect = (file) => {
    const allowed = [".pdf",".doc",".docx",".xls",".xlsx",".csv",".txt"];
    const ext = "." + file.name.split(".").pop().toLowerCase();
    if (!allowed.includes(ext)) { toast.error("Chỉ chấp nhận: PDF, Word, Excel, CSV, TXT"); return; }
    if (file.size > 20 * 1024 * 1024) { toast.error("File tối đa 20MB"); return; }
    setUploadFile(file);
  };

  const handleUpload = async () => {
    if (!uploadFile) { toast.error("Vui lòng chọn file"); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("category", uploadCategory);
      await axiosInstance.post("/knowledge/documents/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Upload thành công! File đang được xử lý...");
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      fetchDocuments();
      // Tự refresh danh sách sau 3s để stat cards cập nhật khi xử lý xong
      setTimeout(fetchKnowledge, 3000);
      setTimeout(fetchKnowledge, 8000);
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload thất bại");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = async (id, fileName) => {
    if (!confirm(`Xóa tài liệu "${fileName}" và toàn bộ nội dung đã trích xuất?`)) return;
    try {
      const res = await axiosInstance.delete(`/knowledge/documents/${id}`);
      toast.success(res.data.message || "Đã xóa tài liệu");
      fetchDocuments();
    } catch { toast.error("Xóa thất bại"); }
  };

  const handleTestQuery = async () => {
    if (!testQuery.trim()) {
      toast.error("Vui lòng nhập câu hỏi cần kiểm thử");
      return;
    }
    setTestLoading(true);
    try {
      const res = await axiosInstance.post("/knowledge/test-query", { query: testQuery.trim() });
      setTestResult(res.data.data || { sources: [], contexts: [] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể kiểm thử RAG");
    } finally {
      setTestLoading(false);
    }
  };

  // ── Derived ─────────────────────────────────────────────────────
  const getCategoryLabel = (v) => categories.find((c) => c.value === v)?.label || v;
  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.keywords.some((k) => k.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  const manualCount = items.filter((i) => !i.source || i.source === "manual").length;
  const fileCount   = items.filter((i) => i.source?.startsWith("file:")).length;

  // ── Shared form fields ───────────────────────────────────────────
  const KnowledgeFormFields = ({ idPrefix = "" }) => (
    <div className="grid gap-4 py-2">
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}title`}>Tiêu đề <span className="text-destructive">*</span></Label>
        <Input id={`${idPrefix}title`} value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Quy trình niềng răng" />
      </div>
      <div className="grid gap-2">
        <Label>Danh mục</Label>
        <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{categories.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}content`}>Nội dung <span className="text-destructive">*</span></Label>
        <Textarea id={`${idPrefix}content`} value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          placeholder="Nội dung chi tiết về kiến thức nha khoa..." rows={5} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}keywords`}>Từ khóa <span className="text-muted-foreground text-xs">(phân cách bằng dấu phẩy)</span></Label>
        <Input id={`${idPrefix}keywords`} value={formData.keywords}
          onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
          placeholder="niềng răng, chỉnh nha, invisalign" />
      </div>
    </div>
  );

  if (loading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Trợ lý AI"
        title="Kiến thức AI"
        description="Quản lý nguồn tri thức để chatbot tư vấn nhất quán và chính xác hơn."
        action={(
        <Dialog open={showAddDialog} onOpenChange={(open) => {
          setShowAddDialog(open);
          if (!open) { resetForm(); setUploadFile(null); setAddMode("manual"); }
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setUploadFile(null); setAddMode("manual"); }}>
              <Plus className="mr-2 h-4 w-4" />Thêm mục mới
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Thêm kiến thức mới</DialogTitle>
              <DialogDescription>Chọn cách thêm nội dung vào knowledge base</DialogDescription>
            </DialogHeader>

            {/* Mode toggle */}
            <div className="flex rounded-lg border p-1 gap-1 bg-muted/40">
              <button
                onClick={() => setAddMode("manual")}
                className={`flex-1 flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-colors
                  ${addMode === "manual"
                    ? "bg-background shadow text-foreground"
                    : "text-muted-foreground hover:text-foreground"}`}
              >
                <BookOpen className="h-4 w-4" />Nhập nội dung
              </button>
              <button
                onClick={() => setAddMode("upload")}
                className={`flex-1 flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-colors
                  ${addMode === "upload"
                    ? "bg-background shadow text-foreground"
                    : "text-muted-foreground hover:text-foreground"}`}
              >
                <Upload className="h-4 w-4" />Upload file
              </button>
            </div>

            {/* ── Mode: Nhập thủ công ── */}
            {addMode === "manual" && (
              <div className="space-y-1">
                <KnowledgeFormFields idPrefix="add-" />
                <DialogFooter className="pt-2">
                  <Button variant="outline" onClick={() => setShowAddDialog(false)}>Hủy</Button>
                  <Button onClick={handleAddItem}><Plus className="mr-2 h-4 w-4" />Thêm mục</Button>
                </DialogFooter>
              </div>
            )}

            {/* ── Mode: Upload file ── */}
            {addMode === "upload" && (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Hỗ trợ PDF, Word (.doc/.docx), Excel (.xls/.xlsx), CSV, TXT — tối đa 20MB.
                  Nội dung sẽ được tự động trích xuất và chia thành các đoạn ngắn.
                </p>

                {/* Drag & drop zone */}
                <div
                  className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-colors cursor-pointer
                    ${dragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFileSelect(f); }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                  {uploadFile ? (
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                      <FileIcon name={uploadFile.name} />
                      <span>{uploadFile.name}</span>
                      <span className="text-muted-foreground text-xs">({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-medium">Kéo thả file vào đây, hoặc click để chọn</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF • Word • Excel • CSV • TXT</p>
                    </>
                  )}
                  <input ref={fileInputRef} type="file" className="hidden"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
                    onChange={(e) => { if (e.target.files[0]) handleFileSelect(e.target.files[0]); }} />
                </div>

                <div className="flex items-end gap-3">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs">Danh mục</Label>
                    <Select value={uploadCategory} onValueChange={setUploadCategory}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{categories.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowAddDialog(false)}>Hủy</Button>
                  <Button onClick={handleUpload} disabled={!uploadFile || uploading}>
                    {uploading
                      ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Đang upload...</>
                      : <><Upload className="mr-2 h-4 w-4" />Upload file</>}
                  </Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>
        )}
      />

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard title="Tổng mục" value={items.length} description="nguồn tri thức" icon={Database} />
        <AdminStatCard title="Đang hoạt động" value={items.filter((i) => i.isActive).length} description="đang dùng cho chatbot" icon={FileText} color="text-emerald-600" tone="bg-emerald-50" />
        <AdminStatCard title="Thủ công" value={manualCount} description="mục nhập trực tiếp" icon={BookOpen} color="text-amber-600" tone="bg-amber-50" />
        <AdminStatCard title="Từ file" value={fileCount} description="mục nhập từ tài liệu" icon={Upload} color="text-blue-600" tone="bg-blue-50" />
      </div>

      <Card className="soft-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Search className="h-4 w-4 text-primary" />
            Test RAG Query
          </CardTitle>
          <CardDescription>Nhập câu hỏi để xem nguồn tri thức nào sẽ được dùng, không gọi LLM.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row">
            <Input
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleTestQuery(); }}
              placeholder="Ví dụ: niềng răng mất bao lâu?"
              className="md:flex-1"
            />
            <Button onClick={handleTestQuery} disabled={testLoading}>
              {testLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
              Kiểm thử
            </Button>
          </div>

          {testResult && (
            <div className="grid gap-3 lg:grid-cols-[280px_minmax(0,1fr)]">
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-sm font-medium">Nguồn tìm được</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(testResult.sources || []).length === 0 ? (
                    <span className="text-sm text-muted-foreground">Không tìm thấy nguồn phù hợp.</span>
                  ) : (
                    testResult.sources.map((source, index) => (
                      <Badge key={`${source.knowledgeId || source.title || source.source}-${index}`} variant="secondary">
                        {source.title || source.source || source.category}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div className="space-y-2">
                {(testResult.contexts || []).slice(0, 5).map((context, index) => (
                  <div key={`${context.metadata?.knowledgeId || index}`} className="rounded-xl border p-3">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{context.metadata?.category || "general"}</Badge>
                      <span className="text-sm font-medium">{context.metadata?.title || context.metadata?.source}</span>
                    </div>
                    <p className="line-clamp-3 text-sm text-muted-foreground">{context.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main table */}
      <Card className="soft-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Database className="h-5 w-5" />Danh sách kiến thức</CardTitle>
          <CardDescription>Dữ liệu sẽ được sử dụng bởi chatbot RAG để trả lời câu hỏi</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <AdminToolbar className="mb-7">
            <AdminSearchBox
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm kiếm theo tiêu đề, nội dung, từ khóa..."
            />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Lọc danh mục" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {categories.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Lọc nguồn" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả nguồn</SelectItem>
                <SelectItem value="manual">Nhập thủ công</SelectItem>
                <SelectItem value="file">File upload</SelectItem>
              </SelectContent>
            </Select>
          </AdminToolbar>

          <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tiêu đề</TableHead>
                  <TableHead>Nguồn</TableHead>
                  <TableHead>Danh mục</TableHead>
                  <TableHead>Từ khóa</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Không tìm thấy mục nào</TableCell></TableRow>
                ) : filteredItems.map((item) => {
                  const isFromFile = item.source?.startsWith("file:");
                  return (
                    <TableRow key={item._id}>
                      <TableCell>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">{item.content}</p>
                      </TableCell>
                      <TableCell>
                        {isFromFile
                          ? <Badge variant="secondary" className="text-xs gap-1"><Upload className="h-3 w-3" />File</Badge>
                          : <Badge variant="outline"   className="text-xs gap-1"><BookOpen className="h-3 w-3" />Thủ công</Badge>}
                      </TableCell>
                      <TableCell><Badge variant="outline">{getCategoryLabel(item.category)}</Badge></TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {item.keywords.slice(0, 3).map((k, i) => <Badge key={i} variant="secondary" className="text-xs">{k}</Badge>)}
                          {item.keywords.length > 3 && <Badge variant="secondary" className="text-xs">+{item.keywords.length - 3}</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.isActive ? "default" : "secondary"} className="cursor-pointer"
                          onClick={() => toggleItemStatus(item)}>
                          {item.isActive ? "Hoạt động" : "Tạm tắt"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => setPreviewItem(item)}><Eye className="h-4 w-4" /></Button>
                          {!isFromFile && (
                            <Button variant="ghost" size="icon" onClick={() => openEditDialog(item)}><Pencil className="h-4 w-4" /></Button>
                          )}
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteItem(item._id)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Uploaded documents status card */}
      {documents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="h-4 w-4" />Tài liệu đã upload ({documents.length})
            </CardTitle>
            <CardDescription>Trạng thái xử lý file vào knowledge base</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên file</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Số đoạn tạo ra</TableHead>
                    <TableHead>Ngày upload</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => {
                    const s = STATUS_CONFIG[doc.status] || STATUS_CONFIG.pending;
                    const StatusIcon = s.icon;
                    return (
                      <TableRow key={doc._id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <FileIcon name={doc.fileName} />
                            <span className="font-medium text-sm">{doc.fileName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5 text-sm">
                              <StatusIcon className={`h-4 w-4 ${s.cls}`} />
                              <span>{s.label}</span>
                            </div>
                            {doc.status === "failed" && doc.errorMessage && (
                              <span className="text-xs text-red-500 max-w-[200px] truncate" title={doc.errorMessage}>
                                {doc.errorMessage}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {doc.chunksCreated > 0
                            ? <Badge variant="secondary">{doc.chunksCreated} đoạn</Badge>
                            : <span className="text-muted-foreground text-sm">—</span>}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(doc.createdAt).toLocaleDateString("vi-VN")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteDoc(doc._id, doc.fileName)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={!!previewItem} onOpenChange={(open) => !open && setPreviewItem(null)}>
        <DialogContent className="sm:max-w-[720px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewItem?.title || "Nội dung knowledge"}</DialogTitle>
            <DialogDescription>
              {previewItem?.source?.startsWith("file:") ? "Nguồn file upload" : "Nguồn nhập thủ công"} · {getCategoryLabel(previewItem?.category)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(previewItem?.keywords || []).map((keyword, index) => (
                <Badge key={`${keyword}-${index}`} variant="secondary">{keyword}</Badge>
              ))}
            </div>
            <div className="whitespace-pre-wrap rounded-xl border bg-muted/20 p-4 text-sm leading-6">
              {previewItem?.content}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa mục kiến thức</DialogTitle>
            <DialogDescription>Cập nhật nội dung kiến thức</DialogDescription>
          </DialogHeader>
          <KnowledgeFormFields idPrefix="edit-" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Hủy</Button>
            <Button onClick={handleEditItem}>Lưu thay đổi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
