import { createFileRoute } from '@tanstack/react-router';
import { Table2, ClipboardPaste, ImageUp, FolderCheck } from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/product/size-chart-management')({
  component: SizeChartManagementPage,
});

function SizeChartManagementPage() {
  return (
    <PublicPageLayout
      badge="Size Chart Management"
      title="Paste Text, Upload Chart Images & Reuse Across Products"
      description="Manage all clothing size charts in one central library inside Commerce & Sizing—no repetitive manual data entry per product."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: ClipboardPaste,
                title: 'Paste Size Chart Text',
                desc: 'Paste tables directly from supplier WhatsApp messages, Google Sheets, Excel, or vendor PDFs and convert them into structured rows.',
              },
              {
                icon: ImageUp,
                title: 'Upload Size Chart Image',
                desc: 'Upload JPG, PNG, or WebP size chart images to extract measurements and confirm uncertain cells before saving.',
              },
              {
                icon: FolderCheck,
                title: 'Saved Reusable Library',
                desc: 'Search, duplicate, edit, and assign saved charts across multiple shirts, hoodies, dresses, and trousers.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-4 text-[18px] font-semibold text-[#101828]">{item.title}</h2>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-[#667085]">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-[#EAECF0] bg-white">
            <div className="flex items-center gap-2 border-b border-[#EAECF0] bg-[#F9FAFB] px-5 py-3.5">
              <Table2 className="h-4 w-4 text-[#155EEF]" />
              <span className="text-[13.5px] font-semibold text-[#101828]">
                Example Structured Size Chart (cm)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="border-b border-[#EAECF0] bg-[#FCFCFD] text-[#475467]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Size</th>
                    <th className="px-5 py-3 font-semibold">Chest</th>
                    <th className="px-5 py-3 font-semibold">Shoulder</th>
                    <th className="px-5 py-3 font-semibold">Length</th>
                    <th className="px-5 py-3 font-semibold">Sleeve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0] text-[#344054]">
                  {[
                    ['S', '92', '42', '66', '19'],
                    ['M', '98', '44', '69', '20'],
                    ['L', '104', '46', '72', '21'],
                    ['XL', '110', '48', '75', '22'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      <td className="px-5 py-3 font-semibold text-[#101828]">{row[0]}</td>
                      <td className="px-5 py-3">{row[1]}</td>
                      <td className="px-5 py-3">{row[2]}</td>
                      <td className="px-5 py-3">{row[3]}</td>
                      <td className="px-5 py-3">{row[4]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}
