
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { changeResumeName, deleteResume, getAllResume } from "../Services/resumeAPI";
import { toast } from "react-hot-toast";
import { Pencil, Eye, Trash2, BarChart3, Plus, Search, SortAsc, Loader2, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { setTemplate } from "../Slices/template";
import { generateAI } from "../Services/aiAPI";

export default function YourResume() {
  const [resumes, setResumes] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [loadingStates, setLoadingStates] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [refresh, setRefresh] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const storedToken = localStorage.getItem("token");
  const token = storedToken ? JSON.parse(storedToken) : null;

  useEffect(() => {
    if (!token) {
      toast.error("Please log in first.");
      navigate("/");
    }
  }, [navigate, token]);

  useEffect(() => {
    if (token) {
      dispatch(getAllResume(token))
        .then((res) => {
          if (res?.data?.resumes) {
            setResumes(res.data.resumes);
          }
        })
        .catch(() => {
          toast.error("Failed to fetch resumes");
        });
    }
  }, [dispatch, token, refresh]);

  const handleRename = async (id) => {
    await dispatch(changeResumeName(editTitle, id, token));
    setRefresh(!refresh);
    setEditingId("");
    setEditTitle("");
  };

  const handleDelete = async (id) => {
    await dispatch(deleteResume(id, token));
    setRefresh(!refresh);
  };

  const view = async (resume) => {
    // Ensure localStorage is updated before navigating
    if (resume.resumeData) {
        localStorage.setItem("achievements", JSON.stringify(resume.resumeData.achievements || []));
        localStorage.setItem("education", JSON.stringify(resume.resumeData.education || []));
        localStorage.setItem("experiences", JSON.stringify(resume.resumeData.experiences || []));
        localStorage.setItem("projects", JSON.stringify(resume.resumeData.projects || []));
        localStorage.setItem("personalInfo", JSON.stringify(resume.resumeData.personalInfo || {}));
        localStorage.setItem("skills", JSON.stringify(resume.resumeData.skills || []));
        localStorage.setItem("resources", JSON.stringify(resume.resumeData.resources || []));
        localStorage.setItem("formData", JSON.stringify(resume.resumeData)); 
    }

    console.log("LocalStorage updated before navigating");

    await dispatch(setTemplate(resume.template)); 

    // Navigate after ensuring data is stored
    navigate("/resume", { state: { formData: resume.resumeData } });
};


  const getATSScore = async (resume) => {
    setLoadingStates((prev) => ({ ...prev, [resume._id]: true }));
    try {
      const fileContent = resume.resumeData || {};
      const personalInfo = fileContent.personalInfo || {};
      const education = fileContent.education || {};
      const experiences = Array.isArray(fileContent.experiences)
        ? fileContent.experiences
        : Array.isArray(fileContent.experience) ? fileContent.experience : [];
      const projects = Array.isArray(fileContent.projects) ? fileContent.projects : [];
      const skills = Array.isArray(fileContent.skills) ? fileContent.skills : [];
      const formattedResume = `
Name: ${personalInfo.name || ""}
Email: ${personalInfo.email || ""}
Phone: ${personalInfo.phone || ""}
Position: ${personalInfo.position || ""}

Education:
- ${education.higher?.degree || ""} from ${education.higher?.name || ""} (${education.higher?.year || ""}) - ${education.higher?.percentage || ""}
- 12th: ${education.twelfth?.name || ""} (${education.twelfth?.year || ""}) - ${education.twelfth?.percentage || ""}
- 10th: ${education.tenth?.name || ""} (${education.tenth?.year || ""}) - ${education.tenth?.percentage || ""}

Experience:
${experiences.map((exp) => `- ${exp.position || ""} at ${exp.company || ""} (${exp.duration || ""})\n  ${exp.description || ""}`).join("\n")}

Projects:
${projects.map((project) => `- ${project.name || ""}: ${project.description || ""} (Tech Stack: ${project.techStack || ""})`).join("\n")}

Skills:
${skills.join(", ")}
`;
      const prompt = `Analyze this resume for ATS compatibility. Do not invent information.
Return only valid JSON in this shape:
{
  "ATS_Analysis": {
    "ATS_Compatibility_Score": 0,
    "Positive_Aspects": [],
    "Areas_for_Improvement": [],
    "Recommended_Keywords_Skills": []
  }
}
Use an integer score from 0 to 100, arrays of strings, and at most 10 recommended keywords.

Resume:
${formattedResume}`;
      const responseText = await generateAI(prompt);
      navigate('/ATS', { state: { atsScore:responseText } });
    } catch (error) {
      console.error("ATS analysis failed:", error);
      toast.error("Failed to fetch ATS score");
    } finally {
      setLoadingStates((prev) => ({ ...prev, [resume._id]: false }));
    }
    
  };

  const filteredResumes = resumes.filter((resume) =>
    resume.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedResumes = [...filteredResumes].sort((a, b) => {
    if (sortOrder === "newest") return new Date(b.updatedAt) - new Date(a.updatedAt);
    if (sortOrder === "oldest") return new Date(a.updatedAt) - new Date(b.updatedAt);
    if (sortOrder === "alphabetical") return a.name.localeCompare(b.name);
    return 0;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
    }).format(date);
  };

  return (
    <div className="p-6 py-20 max-w-6xl mx-auto ">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold">Your Resumes</h1>
        <button onClick={() => navigate("/create-resume")} className="flex items-center bg-gray-900 text-white px-4 py-2 rounded hover:bg-gray-600">
          <Plus className="mr-2 h-4 w-4" /> Create New Resume
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search resumes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 p-2 border rounded w-full"
          />
        </div>
        <div className="flex items-center gap-2">
          <SortAsc className="h-5 w-5 text-gray-600" />
          <select
            className="p-2 border rounded"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Resume Grid */}
      {sortedResumes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedResumes.map((resume) => (
            <div key={resume._id} className="border rounded-lg shadow-md overflow-hidden">
              <div className="p-5 bg-gray-50">
                {editingId === resume._id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="flex-grow border rounded p-1"
                      placeholder="Enter resume name"
                      autoFocus
                    />
                    <button
                      onClick={() => handleRename(resume._id)}
                      className="bg-green-500 text-white p-1 rounded"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{resume.name}</h2>
                    <button onClick={() => setEditingId(resume._id)} className="text-gray-600 hover:text-blue-500">
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="p-5">
                <p className="text-sm text-gray-500">Last updated: {formatDate(resume.updatedAt)}</p>
              </div>

              <div className="bg-gray-50 rounded-lg shadow-md p-4 flex justify-between items-center">
                <button onClick={() => view(resume)} className="flex items-center gap-2 bg-white p-2 rounded-md border border-gray-300 hover:bg-gray-100">
                  <Eye className="h-4 w-4" />
                  View
                </button>

                <button onClick={() => getATSScore(resume)} className="flex items-center gap-2 bg-white p-2 rounded-md border border-gray-300 hover:bg-gray-100">
                  {loadingStates[resume._id] ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="h-4 w-4" />
                      ATS Score
                    </>
                  )}
                </button>

                <button onClick={() => handleDelete(resume._id)} className="flex items-center gap-2 text-red-600 hover:text-red-700 bg-white p-2 rounded-md border border-gray-300 hover:bg-gray-100">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500">No resumes found</div>
      )}
    </div>
  );
}

