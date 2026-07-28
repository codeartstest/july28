from enum import Enum


class CityEnum(str, Enum):
    Istanbul = "Istanbul"
    Cappadocia = "Cappadocia"
    Antalya = "Antalya"
    Izmir = "Izmir"
    Bodrum = "Bodrum"
    Ankara = "Ankara"
    Trabzon = "Trabzon"
    Marmaris = "Marmaris"


class CategoryEnum(str, Enum):
    Historical = "Historical"
    Natural = "Natural"
    Cultural = "Cultural"
    Beach = "Beach"
    Adventure = "Adventure"