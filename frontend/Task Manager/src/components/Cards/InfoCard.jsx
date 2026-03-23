import React from 'react'

const InfoCard = ({icon, label, value, color}) => {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-3 md:h-5 ${color} rounded-full`} />
    
      <p className="text-xs md:text-[14px] text-gray-500">
        <span className="font-bold text-black font-semibold">{value}</span> {label}
      </p>
    </div>
  )
}

export default InfoCard
