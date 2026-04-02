type Props = {
  ticketNumber: string;
  drawDate: string;
  index: number;
};

export default function TicketCard({ ticketNumber, drawDate, index }: Props) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      style={{
        background: '#FFF8E7',
        border: '2px solid #CC0000',
        boxShadow: '0 4px 24px rgba(204,0,0,0.3)',
      }}
    >
      {/* Top perforation strip */}
      <div
        className="ticket-perf h-3 w-full"
        style={{ background: 'repeating-linear-gradient(90deg, #CC0000 0, #CC0000 6px, #FFF8E7 6px, #FFF8E7 14px)' }}
      />

      <div className="flex items-stretch">
        {/* Left stub */}
        <div
          className="flex w-16 shrink-0 flex-col items-center justify-center gap-1 border-r-2 border-dashed px-2 py-4"
          style={{ borderColor: '#CC0000' }}
        >
          <span
            className="font-display text-[10px] font-bold uppercase tracking-wider"
            style={{ color: '#8B0000', writingMode: 'vertical-lr', transform: 'rotate(180deg)' }}
          >
            AzamPesa
          </span>
          <span className="text-xs font-bold text-[#CC0000]">#{index + 1}</span>
        </div>

        {/* Main body */}
        <div className="flex flex-1 flex-col gap-2 px-4 py-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#8B0000]/60">
              Lucky Draw Ticket
            </span>
            <span className="rounded-full bg-[#CC0000]/10 px-2 py-0.5 text-[10px] font-bold text-[#CC0000]">
              VALID
            </span>
          </div>

          <p
            className="font-display text-lg font-bold tracking-wider"
            style={{ color: '#8B0000' }}
          >
            {ticketNumber}
          </p>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-[#8B0000]/50 uppercase tracking-wide">Draw Date</p>
              <p className="text-sm font-semibold text-[#8B0000]">{drawDate}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-[#8B0000]/50 uppercase tracking-wide">Prize</p>
              <p className="text-sm font-bold text-[#CC0000]">Up to TZS 50,000</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom perforation strip */}
      <div
        className="h-3 w-full"
        style={{ background: 'repeating-linear-gradient(90deg, #CC0000 0, #CC0000 6px, #FFF8E7 6px, #FFF8E7 14px)' }}
      />

      {/* Corner stars */}
      <span className="absolute left-3 top-4 text-sm text-[#FFD700]">★</span>
      <span className="absolute right-3 top-4 text-sm text-[#FFD700]">★</span>
    </div>
  );
}
