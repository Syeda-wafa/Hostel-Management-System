import Topbar from "./Topbar";

export default function ComingSoonPage({ title, subtitle, icon: Icon }) {
  return (
    <>
      <Topbar title={title} subtitle={subtitle} />
      <div className="p-8">
        <div className="bg-[#141418] border border-white/5 rounded-xl p-12 flex flex-col items-center text-center">
          {Icon && (
            <div className="w-12 h-12 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mb-4">
              <Icon size={22} />
            </div>
          )}
          <h2 className="text-white font-semibold mb-1">{title} module coming soon</h2>
          <p className="text-gray-500 text-sm max-w-sm">
            This section is scaffolded and wired into the navigation. Build it out the same way
            Rooms and Students were: a page in <code className="text-gray-400">src/pages</code>,
            plus any feature logic in <code className="text-gray-400">src/features</code>.
          </p>
        </div>
      </div>
    </>
  );
}
