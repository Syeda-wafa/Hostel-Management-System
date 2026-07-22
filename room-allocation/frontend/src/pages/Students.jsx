import Topbar from "../components/Topbar"; 
import StudentView from "../components/StudentView"; 
 
export default function Students() { 
  return ( 
    <> 
      <Topbar title="Students" subtitle="Student records and room allocations" /> 
      <div className="p-8"> 
        <StudentView /> 
      </div> 
    </> 
  ); 
} 
